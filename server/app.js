const express = require('express');
const fs = require('fs');
const app = express();

app.use((req, res, next) => {
    const agent = req.headers['user-agent'] ? req.headers['user-agent'].replace(/,/g, '') : 'Unknown';
    const time = new Date().toISOString();
    const method = req.method;
    const resource = req.url;
    const version = `HTTP/${req.httpVersion}`;
    const status = 200;
    const logLine = `${agent},${time},${method},${resource},${version},${status}\n`;
    console.log(logLine.trim());

    fs.appendFile('log.csv', logLine, (err) => {
        if (err) {
            console.error('Failed to write to log.csv:', err);
        }
    });
    next();
});


app.get('/', (req, res) => {
    res.status(200).send('ok');
});

app.get('/logs', (req, res) => {

    fs.readFile('log.csv', 'utf8', (err, data) => {
        if (err) {
           
            return res.status(500).json({ error: "Could not read log file" });
        }

        
        const lines = data.split('\n').filter(line => line.trim() !== '');

        const jsonLogs = [];

        
        for (let i = 1; i < lines.length; i++) {
            
            const values = lines[i].split(',');

           
            if (values.length === 6) {
                jsonLogs.push({
                    "Agent": values[0],
                    "Time": values[1],
                    "Method": values[2],
                    "Resource": values[3],
                    "Version": values[4],
                    "Status": values[5]
                });
            }
        }
        res.json(jsonLogs);
    });
});


module.exports = app;
