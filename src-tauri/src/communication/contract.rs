//! Typed connection contract for ADR-015. No socket creation or IPC cutover here.
//! Existing callers migrate together before the generated IPC contract is switched.
use serde::{Deserialize, Serialize};
use std::net::Ipv4Addr;
use ts_rs::TS;

use crate::communication::configuration::{
    network_definition, serial_definition, NetworkProtocol,
};
use crate::modbus::common::{ModbusError, SerialMode, TransportKind, UnitId};
use crate::modbus::frame::{parse_tcp_response, validate_response_function, Pdu};
use crate::scanner::types::SerialPortParams;
use crate::transport::{
    connection::{ConnectionDefinition, TransportConfig},
    serial::DataBitsSerde,
    tcp::TcpFraming,
    tls::TlsParams,
    TransportError, TransportResult,
};

/// Explicit wire framing, independent of the physical transport.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum WireFormat {
    Rtu,
    Ascii,
    Mbap,
}

impl WireFormat {
    /// Derive from the actual worker definition; not from a coarse IPC kind.
    pub fn from_definition(definition: &ConnectionDefinition) -> Self {
        match &definition.transport {
            TransportConfig::Serial { mode, .. } => match mode {
                SerialMode::Rtu => Self::Rtu,
                SerialMode::Ascii => Self::Ascii,
            },
            TransportConfig::Tcp(config) => match config.framing {
                TcpFraming::Rtu => Self::Rtu,
                TcpFraming::Mbap => Self::Mbap,
            },
            TransportConfig::Udp { mbap, .. } => {
                if *mbap { Self::Mbap } else { Self::Rtu }
            }
        }
    }

    /// Legacy Scanner adapter until typed target propagation is complete.
    pub fn from_scan(kind: TransportKind, tcp: TcpFraming, udp_mbap: bool) -> Self {
        match kind {
            TransportKind::Rtu => Self::Rtu,
            TransportKind::Ascii => Self::Ascii,
            TransportKind::Tcp => if tcp == TcpFraming::Mbap { Self::Mbap } else { Self::Rtu },
            TransportKind::Udp => if udp_mbap { Self::Mbap } else { Self::Rtu },
        }
    }

    /// Encode using the same wire codec as Scanner. Callers validate size first.
    pub fn encode(self, unit: u8, pdu: &[u8], tx: u16) -> Vec<u8> {
        match self {
            Self::Rtu => crate::modbus::rtu::encode(UnitId(unit), pdu),
            Self::Ascii => crate::modbus::ascii::encode(UnitId(unit), pdu),
            Self::Mbap => {
                let mut frame = Vec::with_capacity(7 + pdu.len());
                frame.extend_from_slice(&tx.to_be_bytes());
                frame.extend_from_slice(&0u16.to_be_bytes());
                frame.extend_from_slice(&((1 + pdu.len()) as u16).to_be_bytes());
                frame.push(unit);
                frame.extend_from_slice(pdu);
                frame
            }
        }
    }

    /// Shared structured response decoder for all seven modes.
    pub fn verify_response(self, unit: u8, function: u8, adu: &[u8], tx: u16) -> Result<Pdu, ModbusError> {
        let pdu = match self {
            Self::Mbap => parse_tcp_response(adu, unit, tx)?,
            Self::Rtu => {
                let frame = crate::modbus::rtu::decode(adu)?;
                if frame.unit_id.0 != unit {
                    return Err(ModbusError::UnitIdMismatch { expected: unit, actual: frame.unit_id.0 });
                }
                frame.pdu
            }
            Self::Ascii => {
                let frame = crate::modbus::ascii::decode(adu)?;
                if frame.unit_id.0 != unit {
                    return Err(ModbusError::UnitIdMismatch { expected: unit, actual: frame.unit_id.0 });
                }
                frame.pdu
            }
        };
        validate_response_function(pdu, function)
    }

    /// Recognize the destination even in a malformed full ADU. Do not repair
    /// CRC, LRC, protocol ID or length; RAW is a bench diagnostic operation.
    pub fn raw_unit(self, payload: &[u8]) -> Option<u8> {
        match self {
            Self::Rtu => payload.first().copied(),
            Self::Mbap => payload.get(6).copied(),
            Self::Ascii => {
                if payload.first() != Some(&b':') { return None; }
                let pair = payload.get(1..3)?;
                if !pair.iter().all(|b| b.is_ascii_hexdigit()) { return None; }
                u8::from_str_radix(std::str::from_utf8(pair).ok()?, 16).ok()
            }
        }
    }

    pub fn validate_raw_size(self, full_adu: bool, payload: &[u8]) -> Result<(), String> {
        let maximum = if full_adu { self.max_adu() } else { MAX_PDU };
        if payload.is_empty() { return Err("empty raw PDU/ADU is not allowed".into()); }
        if payload.len() > maximum {
            return Err(format!("raw frame size {} exceeds the {maximum}-byte limit", payload.len()));
        }
        Ok(())
    }

    pub fn prepare_raw(self, unit: u8, full_adu: bool, payload: &[u8], tx: u16) -> Result<Vec<u8>, String> {
        self.validate_unit(unit).map_err(|e| e.to_string())?;
        self.validate_raw_size(full_adu, payload)?;
        if full_adu {
            if let Some(encoded) = self.raw_unit(payload) {
                self.validate_unit(encoded).map_err(|e| e.to_string())?;
            }
            Ok(payload.to_vec())
        } else {
            Ok(self.encode(unit, payload, tx))
        }
    }

    pub fn validate_unit(self, unit: u8) -> TransportResult<()> {
        if unit == 0 || (self != Self::Mbap && unit > 247) {
            return Err(invalid("unsupported unit ID for wire framing"));
        }
        Ok(())
    }

    pub const fn max_adu(self) -> usize {
        match self {
            Self::Rtu => 256,
            Self::Ascii => 513,
            Self::Mbap => 260,
        }
    }
}

pub const MAX_PDU: usize = 253;

/// Network destination; null/omitted port selects the protocol default.
/// Host validation is mode-specific and does not resolve DNS.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, TS)]
#[serde(deny_unknown_fields)]
pub struct NetworkEndpoint {
    pub host: String,
    pub port: Option<u16>,
}

/// Seven legal transport variants. Unit ID and operation timing are not here.
/// The existing NetworkProtocol/SerialMode constructors own runtime mapping.
#[derive(Debug, Clone, Serialize, Deserialize, TS)]
#[serde(tag = "mode", rename_all = "snake_case")]
#[serde(deny_unknown_fields)]
pub enum ConnectionConfig {
    SerialRtu { serial: SerialPortParams },
    SerialAscii { serial: SerialPortParams },
    TcpMbap { endpoint: NetworkEndpoint, connect_timeout_ms: u32 },
    TcpRtu { endpoint: NetworkEndpoint, connect_timeout_ms: u32 },
    TcpTls { endpoint: NetworkEndpoint, connect_timeout_ms: u32, tls: TlsParams },
    UdpMbap { endpoint: NetworkEndpoint },
    UdpRtu { endpoint: NetworkEndpoint },
}

fn invalid(message: &str) -> TransportError {
    TransportError::Other(message.into())
}

fn valid_serial_port_name(port: &str) -> bool {
    if port.is_empty()
        || port.trim() != port
        || port
            .chars()
            .any(|c| c.is_control() || matches!(c, '\u{2028}' | '\u{2029}'))
    {
        return false;
    }
    let com = port.strip_prefix(r"\\.\").unwrap_or(port);
    if let Some(digits) = com
        .get(..3)
        .filter(|p| p.eq_ignore_ascii_case("COM"))
        .and_then(|_| com.get(3..))
    {
        return digits.starts_with(|c: char| ('1'..='9').contains(&c))
            && digits.bytes().all(|b| b.is_ascii_digit());
    }
    port.strip_prefix("/dev/").is_some_and(|path| {
        !path.contains('\\')
            && path
                .split('/')
                .all(|part| !part.is_empty() && part != "." && part != ".." && part.trim() == part)
    })
}

fn validate_serial(serial: &SerialPortParams, mode: SerialMode) -> TransportResult<()> {
    if !valid_serial_port_name(&serial.port_name) || serial.baud_rate == 0 {
        return Err(invalid("invalid serial port or baud"));
    }
    match (mode, serial.data_bits) {
        (_, DataBitsSerde::Eight) | (SerialMode::Ascii, DataBitsSerde::Seven) => Ok(()),
        _ => Err(invalid("unsupported data bits for Modbus serial framing")),
    }
}

fn valid_tcp_hostname(host: &str) -> bool {
    // Match the accepted D.C ASCII hostname policy. Numeric-looking legacy
    // addresses are rejected; no DNS lookup occurs during validation.
    if host.is_empty() || host.len() > 253 { return false; }
    if host.parse::<Ipv4Addr>().is_ok() { return true; }
    let mut labels = host.split('.');
    let last = labels.clone().next_back().unwrap_or("");
    let numeric = last.bytes().all(|b| b.is_ascii_digit());
    let hex_numeric = last.to_ascii_lowercase().strip_prefix("0x")
        .is_some_and(|v| !v.is_empty() && v.bytes().all(|b| b.is_ascii_hexdigit()));
    if numeric || hex_numeric { return false; }
    labels.all(|label| {
        let bytes = label.as_bytes();
        !bytes.is_empty() && bytes.len() <= 63
            && bytes[0].is_ascii_alphanumeric()
            && bytes[bytes.len() - 1].is_ascii_alphanumeric()
            && bytes.iter().all(|b| b.is_ascii_alphanumeric() || *b == b'-')
    })
}

fn validate_endpoint(endpoint: &NetworkEndpoint, udp: bool) -> TransportResult<()> {
    // First checkpoint follows the IPv4/ASCII D.C input scope; IPv6 live-path
    // parity is a separate cutover check, not a change to existing callers.
    let valid = if udp { endpoint.host.parse::<Ipv4Addr>().is_ok() }
        else { valid_tcp_hostname(&endpoint.host) };
    if !valid { return Err(invalid("invalid endpoint for selected protocol")); }
    if endpoint.port == Some(0) { return Err(invalid("port must be nonzero")); }
    Ok(())
}

fn validate_tls(tls: &TlsParams) -> TransportResult<()> {
    match (&tls.client_cert, &tls.client_key) {
        (None, None) => Ok(()),
        (Some(cert), Some(key)) => {
            let valid_path = |path: &std::path::Path| path.to_str().is_some_and(|s|
                !s.is_empty() && s.trim() == s && !s.chars().any(char::is_control));
            if valid_path(cert) && valid_path(key) { Ok(()) }
            else { Err(invalid("invalid TLS certificate/key path")) }
        }
        _ => Err(invalid("TLS requires both certificate and key paths or neither")),
    }
}

impl ConnectionConfig {
    /// Stable protocol label, also used in device and diagnostics identities.
    pub fn mode_name(&self) -> &'static str {
        match self {
            Self::SerialRtu { .. } => "serial_rtu",
            Self::SerialAscii { .. } => "serial_ascii",
            Self::TcpMbap { .. } => "tcp_mbap",
            Self::TcpRtu { .. } => "tcp_rtu",
            Self::TcpTls { .. } => "tcp_tls",
            Self::UdpMbap { .. } => "udp_mbap",
            Self::UdpRtu { .. } => "udp_rtu",
        }
    }

    /// Stable, offline access identity (not a resource/worker key).
    /// No timing, Unit ID, key contents, certificate I/O or DNS resolution.
    /// A configured TLS path pair is fingerprinted, never printed in the key.
    pub fn access_key(&self) -> String {
        use sha2::{Digest, Sha256};
        use serde_json::json;
        let mode = self.mode_name();
        let access = match self {
            Self::SerialRtu { serial } | Self::SerialAscii { serial } => {
                // Normalize Windows COM aliases independently of the build OS;
                // preserve other path spelling (no filesystem canonicalization).
                let uppercase = serial.port_name.to_ascii_uppercase();
                let name = uppercase.strip_prefix(r"\\.\").unwrap_or(&uppercase);
                let port = name.strip_prefix("COM")
                    .and_then(|s| s.parse::<u32>().ok())
                    .filter(|n| *n > 0)
                    .map(|n| format!("COM{n}"))
                    .unwrap_or_else(|| serial.port_name.clone());
                json!([mode, port, serial.baud_rate, serial.data_bits, serial.parity, serial.stop_bits])
            }
            Self::TcpTls { endpoint, tls, .. } => {
                json!([mode, endpoint.host.to_ascii_lowercase(), self.port(),
                    tls.client_cert.as_ref().map(|p|p.to_string_lossy()),
                    tls.client_key.as_ref().map(|p|p.to_string_lossy())])
            }
            Self::TcpMbap { endpoint, .. } | Self::TcpRtu { endpoint, .. }
            | Self::UdpMbap { endpoint } | Self::UdpRtu { endpoint } => {
                json!([mode, endpoint.host.to_ascii_lowercase(), self.port()])
            }
        };
        let fingerprint = hex::encode(Sha256::digest(access.to_string().as_bytes()));
        format!("dev3:{mode}:{fingerprint}")
    }

    pub fn kind(&self) -> TransportKind {
        match self {
            Self::SerialRtu { .. } => TransportKind::Rtu,
            Self::SerialAscii { .. } => TransportKind::Ascii,
            Self::TcpMbap { .. } | Self::TcpRtu { .. } | Self::TcpTls { .. } => TransportKind::Tcp,
            Self::UdpMbap { .. } | Self::UdpRtu { .. } => TransportKind::Udp,
        }
    }
    pub fn wire(&self) -> WireFormat {
        match self {
            Self::SerialRtu { .. } | Self::TcpRtu { .. } | Self::UdpRtu { .. } => WireFormat::Rtu,
            Self::SerialAscii { .. } => WireFormat::Ascii,
            _ => WireFormat::Mbap,
        }
    }
    pub fn serial(&self) -> Option<&SerialPortParams> {
        match self {
            Self::SerialRtu { serial } | Self::SerialAscii { serial } => Some(serial),
            _ => None,
        }
    }
    pub fn network_endpoint(&self) -> Option<&NetworkEndpoint> {
        match self {
            Self::TcpMbap { endpoint, .. } | Self::TcpRtu { endpoint, .. } | Self::TcpTls { endpoint, .. }
            | Self::UdpMbap { endpoint } | Self::UdpRtu { endpoint } => Some(endpoint),
            _ => None,
        }
    }
    pub fn endpoint(&self) -> &str {
        match self {
            Self::SerialRtu { serial } | Self::SerialAscii { serial } => &serial.port_name,
            Self::TcpMbap { endpoint, .. } | Self::TcpRtu { endpoint, .. } | Self::TcpTls { endpoint, .. }
            | Self::UdpMbap { endpoint } | Self::UdpRtu { endpoint } => &endpoint.host,
        }
    }
    pub fn port(&self) -> Option<u16> {
        self.network_endpoint().map(|endpoint| endpoint.port.unwrap_or(
            if matches!(self, Self::TcpTls { .. }) { 802 } else { 502 }))
    }
    pub fn serial_mode(serial: SerialPortParams, mode: SerialMode) -> Self {
        match mode { SerialMode::Rtu => Self::SerialRtu { serial }, SerialMode::Ascii => Self::SerialAscii { serial } }
    }
    pub fn network(endpoint: NetworkEndpoint, protocol: NetworkProtocol, connect_timeout_ms: u32) -> Self {
        match protocol {
            NetworkProtocol::TcpMbap => Self::TcpMbap { endpoint, connect_timeout_ms },
            NetworkProtocol::TcpRtu => Self::TcpRtu { endpoint, connect_timeout_ms },
            NetworkProtocol::TcpTls { tls } => Self::TcpTls { endpoint, connect_timeout_ms, tls },
            NetworkProtocol::UdpMbap => Self::UdpMbap { endpoint },
            NetworkProtocol::UdpRtu => Self::UdpRtu { endpoint },
        }
    }
    pub fn with_host(mut self, host: String) -> Self {
        match &mut self {
            Self::TcpMbap { endpoint, .. } | Self::TcpRtu { endpoint, .. } | Self::TcpTls { endpoint, .. }
            | Self::UdpMbap { endpoint } | Self::UdpRtu { endpoint } => endpoint.host = host,
            _ => {}
        }
        self
    }
    /// Convert validated settings to the existing authoritative worker definition.
    /// No resource is registered/acquired and no connection is opened here.
    pub fn definition(&self, name: &str) -> TransportResult<ConnectionDefinition> {
        let definition = match self {
            Self::SerialRtu { serial } | Self::SerialAscii { serial } => {
                let mode = if matches!(self, Self::SerialRtu { .. }) {
                    SerialMode::Rtu
                } else { SerialMode::Ascii };
                validate_serial(serial, mode)?;
                serial_definition(name, serial, mode)
            }
            Self::TcpMbap { endpoint, connect_timeout_ms }
            | Self::TcpRtu { endpoint, connect_timeout_ms }
            | Self::TcpTls { endpoint, connect_timeout_ms, .. } => {
                validate_endpoint(endpoint, false)?;
                let protocol = match self {
                    Self::TcpMbap { .. } => NetworkProtocol::TcpMbap,
                    Self::TcpRtu { .. } => NetworkProtocol::TcpRtu,
                    Self::TcpTls { tls, .. } => {
                        validate_tls(tls)?;
                        NetworkProtocol::TcpTls { tls: tls.clone() }
                    }
                    _ => return Err(invalid("invalid TCP variant")),
                };
                network_definition(name, &endpoint.host, endpoint.port, protocol,
                    Some(*connect_timeout_ms))?
            }
            Self::UdpMbap { endpoint } | Self::UdpRtu { endpoint } => {
                validate_endpoint(endpoint, true)?;
                let protocol = if matches!(self, Self::UdpMbap { .. }) {
                    NetworkProtocol::UdpMbap
                } else { NetworkProtocol::UdpRtu };
                network_definition(name, &endpoint.host, endpoint.port, protocol, None)?
            }
        };
        definition.resource_key()?;
        Ok(definition)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::communication::configuration::DEFAULT_TCP_CONNECT_TIMEOUT_MS;
    use crate::transport::serial::{ParitySerde, StopBitsSerde};
    use serde_json::json;
    use std::time::Duration;

    fn serial(bits: DataBitsSerde) -> SerialPortParams {
        SerialPortParams { port_name: "COM3".into(), baud_rate: 19200,
            data_bits: bits, parity: ParitySerde::Even, stop_bits: StopBitsSerde::Two }
    }
    #[test]
    fn validates_cross_platform_serial_names_without_opening_ports() {
        for port in [
            "COM1",
            "COM3",
            "COM12",
            r"\\.\COM10",
            r"\\.\COM256",
            "/dev/ttyS0",
            "/dev/ttyUSB0",
            "/dev/ttyACM0",
            "/dev/serial/by-id/usb-example",
            "/dev/tty.usbserial-A900",
            "/dev/cu.usbmodem1101",
            "com3",
        ] {
            let mut params = serial(DataBitsSerde::Eight);
            params.port_name = port.into();
            assert!(validate_serial(&params, SerialMode::Rtu).is_ok(), "{port}");
            assert!(
                validate_serial(&params, SerialMode::Ascii).is_ok(),
                "{port}"
            );
        }
        for port in [
            "",
            " ",
            "COM0",
            "COM",
            "ttyUSB0",
            "/dev/",
            "./dev/ttyS0",
            "192.168.1.1",
            "COM3\n",
            "COM3\0",
            "/dev/tty\u{7f}",
            "/dev/../etc/passwd",
            "/dev//ttyUSB0",
            "/dev/ttyUSB0/",
            " COM3",
        ] {
            let mut params = serial(DataBitsSerde::Eight);
            params.port_name = port.into();
            assert!(
                validate_serial(&params, SerialMode::Rtu).is_err(),
                "{port:?}"
            );
        }
    }

    fn endpoint(host: &str, port: Option<u16>) -> NetworkEndpoint {
        NetworkEndpoint { host: host.into(), port }
    }
    fn cases() -> Vec<(&'static str, ConnectionConfig, WireFormat, Option<u16>)> {
        let ep = endpoint("192.0.2.1", None);
        let connect = DEFAULT_TCP_CONNECT_TIMEOUT_MS;
        vec![
            ("serial_rtu", ConnectionConfig::SerialRtu { serial: serial(DataBitsSerde::Eight) }, WireFormat::Rtu, None),
            ("serial_ascii", ConnectionConfig::SerialAscii { serial: serial(DataBitsSerde::Seven) }, WireFormat::Ascii, None),
            ("tcp_mbap", ConnectionConfig::TcpMbap { endpoint: ep.clone(), connect_timeout_ms: connect }, WireFormat::Mbap, Some(502)),
            ("tcp_rtu", ConnectionConfig::TcpRtu { endpoint: ep.clone(), connect_timeout_ms: connect }, WireFormat::Rtu, Some(502)),
            ("tcp_tls", ConnectionConfig::TcpTls { endpoint: ep.clone(), connect_timeout_ms: connect, tls: TlsParams::default() }, WireFormat::Mbap, Some(802)),
            ("udp_mbap", ConnectionConfig::UdpMbap { endpoint: ep.clone() }, WireFormat::Mbap, Some(502)),
            ("udp_rtu", ConnectionConfig::UdpRtu { endpoint: ep }, WireFormat::Rtu, Some(502)),
        ]
    }

    #[test]
    fn seven_tagged_modes_roundtrip_and_map_to_existing_runtime() {
        for (mode, config, wire, port) in cases() {
            let encoded = serde_json::to_value(&config).unwrap();
            assert_eq!(encoded["mode"], mode);
            let decoded: ConnectionConfig = serde_json::from_value(encoded.clone()).unwrap();
            assert_eq!(serde_json::to_value(&decoded).unwrap(), encoded);
            let target = crate::scanner::types::DeviceTarget {connection:decoded.clone(),unit_id:1};
            let encoded_target=serde_json::to_value(&target).unwrap();
            let target:crate::scanner::types::DeviceTarget=serde_json::from_value(encoded_target.clone()).unwrap();
            assert_eq!(serde_json::to_value(&target).unwrap(),encoded_target);
            assert_eq!(target.wire(),wire);
            assert_eq!(WireFormat::from_definition(&target.definition("target").unwrap()),wire);
            let d = decoded.definition("test").unwrap();
            assert_eq!(WireFormat::from_definition(&d), wire);
            match d.transport {
                TransportConfig::Serial { config, .. } => {
                    assert_eq!(port, None);
                    assert_eq!(config.baud_rate, 19200);
                    assert_eq!(config.parity, ParitySerde::Even);
                    assert_eq!(config.stop_bits, StopBitsSerde::Two);
                }
                TransportConfig::Tcp(c) => {
                    assert_eq!(Some(c.port), port);
                    assert_eq!(c.connect_timeout, Duration::from_millis(2000));
                    assert_eq!(c.tls.is_some(), mode == "tcp_tls");
                }
                TransportConfig::Udp { port: p, .. } => assert_eq!(Some(p), port),
            }
            assert!(wire.validate_unit(0).is_err());
            assert!(wire.validate_unit(1).is_ok());
            assert!(wire.validate_unit(247).is_ok());
            assert_eq!(wire.validate_unit(248).is_ok(), wire == WireFormat::Mbap);
            assert_eq!(wire.validate_unit(255).is_ok(), wire == WireFormat::Mbap);
        }
        assert_eq!(WireFormat::Rtu.max_adu(), 256);
        assert_eq!(WireFormat::Ascii.max_adu(), 513);
        assert_eq!(WireFormat::Mbap.max_adu(), 260);
        assert_eq!(MAX_PDU, 253);
    }

    #[test]
    fn illegal_combinations_and_invalid_settings_fail_before_registration() {
        for value in [
            json!({"mode":"tcp_rtu","endpoint":{"host":"192.0.2.1","port":502},"connect_timeout_ms":2000,"tls":{}}),
            json!({"mode":"udp_mbap","endpoint":{"host":"192.0.2.1","port":502},"connect_timeout_ms":2000}),
            json!({"mode":"tcp_tls","endpoint":{"host":"192.0.2.1","port":802},"connect_timeout_ms":2000}),
            json!({"mode":"unknown"}),
        ] {
            assert!(serde_json::from_value::<ConnectionConfig>(value).is_err());
        }
        assert!(ConnectionConfig::SerialRtu { serial: serial(DataBitsSerde::Seven) }.definition("bad").is_err());
        for host in ["localhost", "192.0.2.256", "192.0.2.01", "192.0.2.1:502"] {
            assert!(ConnectionConfig::UdpRtu { endpoint: endpoint(host, None) }.definition("bad").is_err());
        }
        for host in ["http://plc", "127.1", "0x7f000001", "plc..local", ""] {
            assert!(ConnectionConfig::TcpMbap { endpoint: endpoint(host, None), connect_timeout_ms: 2000 }.definition("bad").is_err());
        }
        for timeout in [0, 20001] {
            assert!(ConnectionConfig::TcpMbap { endpoint: endpoint("plc-01.local", None), connect_timeout_ms: timeout }.definition("bad").is_err());
        }
        assert!(ConnectionConfig::TcpMbap { endpoint: endpoint("192.0.2.1", Some(0)), connect_timeout_ms: 2000 }.definition("bad").is_err());
        let tls = TlsParams { client_cert: Some("client.pem".into()), client_key: None };
        assert!(ConnectionConfig::TcpTls { endpoint: endpoint("plc-01.local", None), connect_timeout_ms: 2000, tls }.definition("bad").is_err());
    }

    #[test]
    fn explicit_port_and_connect_timeout_retained() {
        let config = ConnectionConfig::TcpTls { endpoint: endpoint("plc-01.local", Some(1802)),
            connect_timeout_ms: 4000, tls: TlsParams { client_cert: Some("client.pem".into()), client_key: Some("client.key".into()) } };
        let d = config.definition("test").unwrap();
        match d.transport {
            TransportConfig::Tcp(c) => {
                assert_eq!(c.port, 1802);
                assert_eq!(c.connect_timeout, Duration::from_millis(4000));
                assert!(c.tls.unwrap().client_key.is_some());
            }
            _ => panic!("expected TLS TCP definition"),
        }
    }
}

#[cfg(test)]
mod raw_policy_tests {
    use super::*;
    #[test]
    fn framing_limits_and_raw_payload_policy() {
        for wire in [WireFormat::Rtu,WireFormat::Ascii,WireFormat::Mbap] {
            let payload=[3,0,0,0,1];
            let adu=wire.encode(1,&payload,19);
            assert_eq!(wire.prepare_raw(1,false,&payload,19).unwrap(),adu);
            assert_eq!(wire.prepare_raw(1,true,&adu,88).unwrap(),adu);
            assert_eq!(wire.raw_unit(&adu),Some(1));
            assert!(wire.prepare_raw(0,false,&payload,19).is_err());
            assert!(wire.prepare_raw(1,true,&wire.encode(0,&payload,19),19).is_err());
            assert_eq!(wire.prepare_raw(1,true,&wire.encode(255,&payload,19),19).is_ok(),wire==WireFormat::Mbap);
            assert!(wire.validate_raw_size(false,&[0;253]).is_ok());
            assert!(wire.validate_raw_size(false,&[0;254]).is_err());
            assert!(wire.validate_raw_size(true,&vec![0;wire.max_adu()]).is_ok());
            assert!(wire.validate_raw_size(true,&vec![0;wire.max_adu()+1]).is_err());
        }
        assert_eq!(WireFormat::from_scan(TransportKind::Tcp,TcpFraming::Rtu,false),WireFormat::Rtu);
        assert_eq!(WireFormat::from_scan(TransportKind::Udp,TcpFraming::Mbap,true),WireFormat::Mbap);
        assert_eq!(WireFormat::Ascii.raw_unit(b":ff"),Some(255));
    }
}

#[cfg(test)]
mod response_policy_tests {
    use super::*;
    #[test]
    fn common_response_decoder_checks_unit_function_and_mbap_transaction() {
        for wire in [WireFormat::Rtu,WireFormat::Ascii,WireFormat::Mbap] {
            let adu=wire.encode(7,&[3,2,0,42],19);
            assert_eq!(wire.verify_response(7,3,&adu,19).unwrap().to_bytes(),vec![3,2,0,42]);
            assert!(wire.verify_response(8,3,&adu,19).is_err());
            assert!(wire.verify_response(7,4,&adu,19).is_err());
            if wire==WireFormat::Mbap { assert!(wire.verify_response(7,3,&adu,20).is_err()); }
        }
    }
}

#[cfg(test)]
mod identity_tests {
    use super::*;
    use crate::scanner::types::DeviceTarget;
    use crate::transport::serial::{ParitySerde, StopBitsSerde};
    #[test]
    fn device_identity_distinguishes_access_not_timing() {
        let ep=NetworkEndpoint{host:"PLC.local".into(),port:None};
        let modes=[
            ConnectionConfig::TcpMbap{endpoint:ep.clone(),connect_timeout_ms:2000},
            ConnectionConfig::TcpRtu{endpoint:ep.clone(),connect_timeout_ms:2000},
            ConnectionConfig::TcpTls{endpoint:ep.clone(),connect_timeout_ms:2000,tls:TlsParams::default()},
            ConnectionConfig::UdpMbap{endpoint:ep.clone()},
            ConnectionConfig::UdpRtu{endpoint:ep.clone()},
            ConnectionConfig::SerialRtu{serial:SerialPortParams{port_name:"COM3".into(),baud_rate:9600,data_bits:DataBitsSerde::Eight,parity:ParitySerde::None,stop_bits:StopBitsSerde::One}},
            ConnectionConfig::SerialAscii{serial:SerialPortParams{port_name:"COM3".into(),baud_rate:9600,data_bits:DataBitsSerde::Seven,parity:ParitySerde::Even,stop_bits:StopBitsSerde::One}},
        ];
        let keys:std::collections::HashSet<_>=modes.iter().map(|c|DeviceTarget{connection:c.clone(),unit_id:1}.device_key()).collect();
        assert_eq!(keys.len(),7);
        let a=DeviceTarget{connection:modes[0].clone(),unit_id:1};
        let b=DeviceTarget{connection:ConnectionConfig::TcpMbap{endpoint:NetworkEndpoint{host:"plc.local".into(),port:Some(502)},connect_timeout_ms:5000},unit_id:1};
        assert_eq!(a.device_key(),b.device_key());
        assert_ne!(a.device_key(),DeviceTarget{unit_id:2,..b.clone()}.device_key());
        let mut changed=modes[5].clone();
        if let ConnectionConfig::SerialRtu{serial}=&mut changed {serial.parity=ParitySerde::Even;}
        assert_ne!(modes[5].access_key(),changed.access_key());
        let mut alias=modes[5].clone();
        if let ConnectionConfig::SerialRtu{serial}=&mut alias {serial.port_name="com3".into();}
        assert_eq!(modes[5].access_key(),alias.access_key());
        let tls=ConnectionConfig::TcpTls{endpoint:ep,connect_timeout_ms:2000,tls:TlsParams{client_cert:Some("client.pem".into()),client_key:Some("private.key".into())}};
        assert_ne!(modes[2].access_key(),tls.access_key());
        assert!(!tls.access_key().contains("private.key"));
        let encoded=serde_json::to_string(&tls).unwrap();
        let decoded:ConnectionConfig=serde_json::from_str(&encoded).unwrap();
        assert_eq!(tls.access_key(),decoded.access_key());
    }
}
