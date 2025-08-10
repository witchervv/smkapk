export default async function handler(req, res) {
  const FILE_ID = process.env.FILE_ID;              
  const FILENAME = process.env.FILENAME || "smoke.apk";
  const API_KEY = process.env.GDRIVE_API_KEY;       

  if (!FILE_ID || !API_KEY) {
    res.status(500).send("Server misconfigured: FILE_ID or GDRIVE_API_KEY missing");
    return;
  }

  const driveUrl = `https://www.googleapis.com/drive/v3/files/1tIaU_H998vnkqbOXVFMAhDXQUlT4PTAG?alt=media&key=AIzaSyAQMrD-mw6uC3TaheUx0bHz1GkT9U5z7vo`;

  const headers = {};
  if (req.headers.range) headers["Range"] = req.headers.range;

  const upstream = await fetch(driveUrl, { headers });

  res.status(upstream.status);
  res.setHeader("Content-Type", "application/vnd.android.package-archive");
  res.setHeader("Content-Disposition", `attachment; filename="${FILENAME}"`);
  res.setHeader("Cache-Control", "public, max-age=3600, immutable");

  for (const h of ["Content-Length", "Accept-Ranges", "Content-Range", "ETag", "Last-Modified"]) {
    const v = upstream.headers.get(h);
    if (v) res.setHeader(h, v);
  }

  const buf = Buffer.from(await upstream.arrayBuffer());
  res.end(buf);
}
