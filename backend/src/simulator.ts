import mqtt from 'mqtt';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const mqttOptions: mqtt.IClientOptions = { protocol: 'mqtts' };
if (process.env.MQTT_USERNAME) mqttOptions.username = process.env.MQTT_USERNAME;
if (process.env.MQTT_PASSWORD) mqttOptions.password = process.env.MQTT_PASSWORD;

const client = mqtt.connect(process.env.MQTT_BROKER_URL!, mqttOptions);

client.on('connect', () => {
  console.log('Simulator connected to MQTT broker!');
  
  setInterval(() => {
    const statusChoices = ['ACTIVE', 'ACTIVE', 'ACTIVE', 'EXPIRING', 'EMPTY'];
    const randStatus = () => statusChoices[Math.floor(Math.random() * statusChoices.length)];

    const payload = {
      temp_s1: +(20 + Math.random() * 10).toFixed(1),
      hum_s1:  +(40 + Math.random() * 20).toFixed(1),
      temp_s2: +(20 + Math.random() * 10).toFixed(1),
      hum_s2:  +(40 + Math.random() * 20).toFixed(1),
      water_s1: Math.random() > 0.95 ? 1 : 0, // 5% chance of water leak
      water_s2: Math.random() > 0.95 ? 1 : 0,
      flame: Math.random() > 0.98 ? 1 : 0,     // 2% chance of fire
      shelf1: randStatus(),
      shelf2: randStatus(),
    };
    
    // The ESP32 code uses a single inventory/system topic
    client.publish('inventory/system', JSON.stringify(payload));
    console.log(`Published simulated telemetry:`, payload);
  }, 5000); // every 5 seconds
});
