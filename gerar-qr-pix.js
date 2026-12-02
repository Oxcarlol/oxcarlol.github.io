// Gera img/pix-ebook.svg (QR code do Pix do ebook) a partir do CONFIG do index.html.
// Rode de novo sempre que mudar chave, nome, cidade ou preço.
// Uso: node gerar-qr-pix.js <pasta-node_modules-que-tem-o-qrcode>
const fs = require("fs");
const path = require("path");
const QRCode = require(path.join(process.argv[2] || "node_modules", "qrcode"));

const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const pega = (k) => (html.match(new RegExp(k + ':\\s*"([^"]*)"')) || [])[1] || "";
const cfg = { chave: pega("pixChave"), nome: pega("pixNome"), cidade: pega("pixCidade"), valor: pega("precoEbook") };
if (!cfg.chave) { console.error("Sem chave Pix no CONFIG."); process.exit(1); }

// Mesma lógica do index.html (BR Code estático do Banco Central)
const semAcento = (s, max) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 ]/g, "").toUpperCase().slice(0, max);
const campo = (id, v) => id + String(v.length).padStart(2, "0") + v;
function crc16(str) {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
const conta = campo("00", "br.gov.bcb.pix") + campo("01", cfg.chave);
let p = campo("00", "01") + campo("26", conta) + campo("52", "0000") + campo("53", "986") + campo("54", cfg.valor) +
        campo("58", "BR") + campo("59", semAcento(cfg.nome, 25)) + campo("60", semAcento(cfg.cidade, 15)) + campo("62", campo("05", "EBOOK")) + "6304";
p += crc16(p);

QRCode.toString(p, { type: "svg", errorCorrectionLevel: "M", margin: 2, color: { dark: "#0d0a15", light: "#ffffff" } }, (err, svg) => {
  if (err) throw err;
  fs.writeFileSync(path.join(__dirname, "img", "pix-ebook.svg"), svg);
  console.log("QR salvo em img/pix-ebook.svg");
  console.log("Payload:", p);
});
