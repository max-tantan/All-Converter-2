import { createServer } from 'node:http'
import { downloadVideo } from './video.js'

createServer((req, res) => {
  downloadVideo(req, res, () => { res.writeHead(404); res.end() }).catch(() => res.destroy())
}).listen(Number(process.env.PORT || 3001))
