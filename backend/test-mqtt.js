require('dotenv').config();
const mqtt = require('mqtt');

const brokerUrl = process.env.MQTT_BROKER_URL;
const options = {
  username: process.env.MQTT_USERNAME,
  password: process.env.MQTT_PASSWORD,
  protocol: 'mqtts',
  rejectUnauthorized: false
};

console.log('Connecting to', brokerUrl);
const client = mqtt.connect(brokerUrl, options);

client.on('connect', () => {
  console.log('Connected! Publishing mock Wokwi data...');
  const payload = {
    transformer_id: "TR001",
    temperature: 45,
    voltage: 15.2,
    current: 4.8,
    oilLevel: 60,
    critical: false,
    alarms: []
  };
  
  client.publish('sentinel/transformers/TR001', JSON.stringify(payload), { qos: 1 }, (err) => {
    if (err) console.error('Publish error:', err);
    else console.log('Published successfully!');
    setTimeout(() => process.exit(0), 1000);
  });
});

client.on('error', (err) => {
  console.error('Connection error:', err);
});
