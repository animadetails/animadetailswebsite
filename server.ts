import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Let's print startup logs safely
  console.log("Starting full-stack Express + Vite server...");

  // API 1: Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API 2: Fetch and scrape public Google Drive folders
  app.get("/api/drive-folder", async (req, res) => {
    try {
      const folderUrl = req.query.url as string;
      if (!folderUrl) {
        return res.status(400).json({ error: "El enlace o ID de carpeta es requerido" });
      }

      // Extract raw ID from folder path if a complete URL is provided
      let folderId = folderUrl.trim();
      
      // Match typical GDrive folder structures
      // e.g. https://drive.google.com/drive/folders/1A2B_C3D... or /folders/([a-zA-Z0-9_-]+)
      const folderMatch = folderUrl.match(/\/folders\/([a-zA-Z0-9_-]+)/);
      if (folderMatch) {
        folderId = folderMatch[1];
      } else {
        // Also match standard file view links in case user specified a file path by mistake
        const fileMatch = folderUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
        if (fileMatch) {
          folderId = fileMatch[1];
        }
      }

      // Validate ID length/pattern
      if (!/^[a-zA-Z0-9_-]{15,50}$/.test(folderId)) {
        return res.status(400).json({ error: "Identificador de carpeta de Google Drive inválido" });
      }

      console.log(`[DriveScraper] Fetching folder items for ID: ${folderId}`);
      const driveUrl = `https://drive.google.com/drive/folders/${folderId}`;

      const response = await fetch(driveUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8",
          "Accept-Language": "es-ES,es;q=0.9,en-US;q=0.8,en;q=0.7",
        }
      });

      if (!response.ok) {
        return res.status(response.status).json({ 
          error: `No se pudo acceder a la carpeta. Deberá estar configurada como pública ("Cualquier persona con el enlace puede ver"). Código: ${response.status}` 
        });
      }

      const html = await response.text();

      // Look for individual file entries by searching for /file/d/ID/view links
      const fileIdMatch = /\/file\/d\/([a-zA-Z0-9_-]{28,45})\/view/g;
      const fileIds: string[] = [];
      let regexMatch;
      while ((regexMatch = fileIdMatch.exec(html)) !== null) {
        fileIds.push(regexMatch[1]);
      }

      const uniqueIds = Array.from(new Set(fileIds));
      console.log(`[DriveScraper] Extracted ${uniqueIds.length} file IDs from page HTML`);

      // Attempt to retrieve associated file names inside BOOTSTRAP_DATA arrays or ds:3 script tag
      const files = uniqueIds.map((id, index) => {
        // We look for name near the id pattern inside string structures like: ["id","filename",... or similar
        const nameRegex = new RegExp(`\\["${id}"\\s*,\\s*"([^"]+)"`);
        const nameMatch = html.match(nameRegex);
        
        let name = "Detalle Articulo";
        if (nameMatch && nameMatch[1]) {
          name = nameMatch[1];
          // Simple cleaning for Unicode strings
          try {
            name = JSON.parse(`"${name}"`);
          } catch (e) {
            // Keep unchanged
          }
        } else {
          // Alternative filename finder for drive folders page:
          // Look for: ["id", [["name", ...]] orsimilar
          const altNameRegex = new RegExp(`"${id}"\\s*,\\s*[^,]+,\\s*"([^"]+)"`);
          const altMatch = html.match(altNameRegex);
          if (altMatch && altMatch[1]) {
            name = altMatch[1];
          } else {
            name = `Imagen ${index + 1}`;
          }
        }

        // Clean extension if present, e.g. .png, .jpg
        const dotIdx = name.lastIndexOf(".");
        if (dotIdx > 0) {
          name = name.substring(0, dotIdx);
        }

        // Convert spaces or custom hyphens
        name = name.replace(/[_-]/g, " ").trim();
        // Capitalize first letters
        name = name.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");

        return {
          id,
          title: name,
          imageUrl: `https://lh3.googleusercontent.com/d/${id}`,
          description: "Artículo personalizado exclusivo de AnimaDetails directo de la colección de Google Drive.",
        };
      });

      res.json({ folderId, files });
    } catch (error: any) {
      console.error("[DriveScraper] Error scraping drive folder:", error);
      res.status(500).json({ error: error.message || "Error interno del servidor al procesar la carpeta" });
    }
  });

  // Vite middleware for development or static serving for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware loaded.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving production build from:", distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
