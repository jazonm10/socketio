// torque.js
import { SerialPort, ReadlineParser } from 'serialport'

export function startTorque (portPath = "COM3") {
  // List all ports
//   const listPorts = await SerialPort.list();
//   console.log("Available ports:", listPorts);

  const port = new SerialPort({
    path: "COM3", // replace with actual port
    baudRate: 9600,
    autoOpen: false, // explicitly control opening
    });

    const parser = port.pipe(new ReadlineParser({ delimiter: "\r\n" }));

    port.open((err) => {
    if (err) {
        return console.error("Failed to open port:", err.message);
    }
        console.log("Port successfully opened!");
    });

    port.on("data", (buffer) => {
        console.log("Raw hex:", buffer.toString("hex")); // just for debugging

        // Convert buffer to torque
        const torque = bufferToTorque(buffer);
        if (torque !== null) {
            console.log(`Torque: ${torque.toFixed(1)} N·m`);
        }
    });

    // Parsed data
    parser.on("data", (line) => {
        console.log('data')
        const text = line.trim();
        if (!text) return; // ignore empty lines

        // Parse numeric torque
        let torque = parseFloat(text);

        // If key=value format, parse it
        if (isNaN(torque) && text.includes("=")) {
            const obj = {};
            text.split(";").forEach(part => {
            const [key, value] = part.split("=");
            if (key && value) obj[key.trim()] = value.trim();
            });
            torque = parseFloat(obj.TRQ);
        }

        if (!isNaN(torque)) {
            console.log(`Torque recorded: ${torque.toFixed(1)} N·m`);
        }
    });

    function bufferToTorque (buffer) {
        if (buffer.length < 4) return null; // not enough bytes

        // skip first 2 header bytes (78 7e)
        // read the first 2-byte torque value
        const raw = buffer.readUInt16BE(2); // use LE if numbers look wrong

        // HP-250 scaling: divide by 100 to get N·m
        const torque = raw / 100;

        return torque;
    }

//   const port = new SerialPort({
//     path: portPath,
//     baudRate: 9600,
//     dataBits: 8,
//     stopBits: 1,
//     parity: "none",
//     autoOpen: false,
//   });


//   const parser = port.pipe(new ReadlineParser({ delimiter: "\r\n" }));

  

// //   console.log('open', parser);

//   port.on("open", () => {
//     console.log(`Torque meter connected on ${portPath}`);
//   });

//   parser.on("data", (data) => {
//     const parts = line.split(";"); // split key-value pairs
//     const obj = {};
//     parts.forEach((part) => {
//         const [key, value] = part.split("=");
//         if (key && value) obj[key.trim()] = value.trim();
//     });
//     console.log("Torque reading:", obj);
//   });

  

//   port.on("error", (err) => {
//     console.error("Serial error:", err);
//   });
}