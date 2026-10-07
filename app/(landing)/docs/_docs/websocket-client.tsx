import { DocHeading1, DocHeading2, DocParagraph, CodeBlock, PrevNextNav, Badge } from "../_components/DocComponents";
export function WebsocketClientDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge variant="ws">WebSocket</Badge></div>
    <DocHeading1>Client Integration</DocHeading1>
    <DocParagraph>How to subscribe to live device events from a browser or Node.js client.</DocParagraph>
    <DocHeading2 id="browser">Browser Example</DocHeading2>
    <CodeBlock language="javascript">{`
const ws = new WebSocket(\`ws://localhost:3001/ws?token=\${accessToken}\`);

ws.onopen = () => {
  // Subscribe to a specific device channel
  ws.send(JSON.stringify({
    type: 'subscribe',
    deviceId: 'DEV-4A9AE932'
  }));
};

ws.onmessage = (event) => {
  const frame = JSON.parse(event.data);

  switch (frame.type) {
    case 'telemetry.updated':
      console.log('Telemetry:', frame.data.data);
      break;
    case 'device.status':
      console.log('Status:', frame.data.status);
      break;
    case 'command.updated':
      console.log('Command', frame.data.commandId, '->', frame.data.status);
      break;
  }
};

ws.onclose = () => {
  // Implement exponential backoff reconnect here
};`}</CodeBlock>
    <DocHeading2 id="react-hook">React Hook (useDeviceWS)</DocHeading2>
    <CodeBlock language="typescript">{`
import { useDeviceWS } from "@/features/ws/WSProvider";

function DeviceTelemetry({ device }) {
  const [telemetry, setTelemetry] = useState(null);
  const [status, setStatus] = useState(device.status);

  useDeviceWS(device.deviceId, {
    onTelemetry: (data) => setTelemetry(data),
    onStatus: (data) => setStatus(data.status),
    onCommand: (data) => console.log('Command ack:', data),
  });

  return <div>{telemetry?.data?.temperature}°C</div>;
}`}</CodeBlock>
    <PrevNextNav prev={{ label: "Event Types", slug: "websocket-events" }} next={{ label: "App Architecture", slug: "frontend-architecture" }} />
  </>);
}
