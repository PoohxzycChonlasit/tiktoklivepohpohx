using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;

public static class BuildPaintedAssets {
  static readonly string Root = @"F:\Projects\tiktoklivepohpohx";
  static readonly string Source = Path.Combine(Root, "design", "iso-pipeline", "method-a");
  static readonly string OutDir = Path.Combine(Root, "public", "assets", "iso-painted");

  public static string Run() {
    Directory.CreateDirectory(OutDir);
    var sofa = Clean(LoadPng(Path.Combine(Source, "sofa.png")));
    var chair = Clean(LoadPng(Path.Combine(Source, "chair.png")));
    var person = Clean(LoadPng(Path.Combine(Source, "person.png")));
    var swatch = Clean(LoadPng(Path.Combine(Source, "swatch.png")));
    var table = Clean(LoadJpeg(Path.Combine(Source, "table.jpg")));
    var sit = Clean(LoadJpeg(Path.Combine(Source, "sit.jpg")));

    Bitmap back, seat, front, wall, floor;
    SplitSofa(sofa, out back, out seat, out front);
    SplitRoom(swatch, out wall, out floor);
    var shadow = MakeShadow(180, 64);

    var sofaOut = Fit(sofa, 176);
    var backOut = Fit(back, 176);
    var seatOut = Fit(seat, 176);
    var frontOut = Fit(front, 176);
    double chairScale = 176.0 / Math.Max(1, sofa.Height);
    var chairOut = Fit(chair, Math.Max(48, (int)Math.Round(chair.Height * chairScale)));
    var personOut = Fit(person, Math.Max(48, (int)Math.Round(person.Height * chairScale * 0.92)));
    var sitOut = Fit(sit, Math.Max(48, (int)Math.Round(personOut.Height * 0.86)));
    var tableOut = Fit(table, Math.Max(48, (int)Math.Round(chairOut.Height * 0.92)));
    int roomW = sofaOut.Width * 2;
    double roomScale = roomW / (double)Math.Max(1, floor.Width);
    var floorOut = Fit(floor, Math.Max(64, (int)Math.Round(floor.Height * roomScale)));
    var wallOut = Fit(wall, Math.Max(64, (int)Math.Round(wall.Height * roomScale)));

    Save(sofaOut, "sofa.png");
    Save(backOut, "sofa-back.png");
    Save(seatOut, "sofa-base.png");
    Save(frontOut, "sofa-front.png");
    Save(chairOut, "chair.png");
    Save(tableOut, "table.png");
    Save(personOut, "avatar-stand.png");
    Save(personOut, "avatar-walk.png");
    Save(sitOut, "avatar-sit.png");
    var shellScale = roomW / (double)Math.Max(1, swatch.Width);
    var shellOut = Fit(swatch, Math.Max(64, (int)Math.Round(swatch.Height * shellScale)));
    Save(shellOut, "shell.png");
    Save(shadow, "shadow.png");
    Save(swatch, Path.Combine(Source, "shell-clean.png"));
    // The color split tears the checker and the plaster. Keep the renders
    // beside the source so the failed separation stays inspectable.
    Save(floorOut, Path.Combine(Source, "split-failed-floor.png"));
    Save(wallOut, Path.Combine(Source, "split-failed-wall.png"));

    var sofaAnchor = Anchor(sofaOut);
    var shellAnchor = Anchor(shellOut);
    var assets = new[] {
      Entry("sofa", sofaOut, sofaAnchor.X, sofaAnchor.Y, 0.58),
      Entry("sofa-back", backOut, sofaAnchor.X, sofaAnchor.Y, 0.58),
      Entry("sofa-base", seatOut, sofaAnchor.X, sofaAnchor.Y, 0.58),
      Entry("sofa-front", frontOut, sofaAnchor.X, sofaAnchor.Y, 0.58),
      Entry("chair", chairOut),
      Entry("table", tableOut),
      Entry("avatar-stand", personOut),
      Entry("avatar-walk", personOut),
      Entry("avatar-sit", sitOut),
      Entry("shell", shellOut, shellAnchor.X, shellAnchor.Y, 1),
      Entry("shadow", shadow, shadow.Width / 2.0, shadow.Height * 0.55, 1)
    };
    var json = new StringBuilder();
    json.Append("{\n  \"projection\": \"2:1\",\n  \"unitPx\": 32,\n  \"method\": \"painted-isometric\",\n  \"author\": \"NO CHILL CLUB painted sprites from the Method A lineup\",\n  \"assets\": [\n");
    for (int i = 0; i < assets.Length; i++) {
      json.Append(assets[i]);
      if (i < assets.Length - 1) json.Append(",\n");
    }
    json.Append("\n  ]\n}\n");
    File.WriteAllText(Path.Combine(OutDir, "manifest.json"), json.ToString());
    return "sofa " + sofaOut.Width + "x" + sofaOut.Height
      + " chair " + chairOut.Width + "x" + chairOut.Height
      + " person " + personOut.Width + "x" + personOut.Height
      + " sit " + sitOut.Width + "x" + sitOut.Height
      + " table " + tableOut.Width + "x" + tableOut.Height
      + " shell " + shellOut.Width + "x" + shellOut.Height;
  }

  static string Entry(string id, Bitmap bmp) {
    var anchor = Anchor(bmp);
    return Entry(id, bmp, anchor.X, anchor.Y, 0.58);
  }

  static string Entry(string id, Bitmap bmp, double ax, double ay, double scale) {
    return "    {\"id\": \"" + id + "\", \"file\": \"" + id + ".png\", \"width\": " + bmp.Width
      + ", \"height\": " + bmp.Height + ", \"anchorX\": " + ax.ToString("0.00")
      + ", \"anchorY\": " + ay.ToString("0.00") + ", \"pixelScale\": " + scale.ToString("0.00") + "}";
  }

  static PointF Anchor(Bitmap bmp) {
    var raw = Read(bmp);
    int minY = bmp.Height, maxY = 0, minX = bmp.Width, maxX = 0, count = 0;
    for (int y = 0; y < bmp.Height; y++) {
      for (int x = 0; x < bmp.Width; x++) {
        if (raw[y * bmp.Width + x].A < 24) continue;
        count++;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
    if (count == 0) return new PointF(bmp.Width / 2f, bmp.Height - 1);
    int band = Math.Max(minY, maxY - Math.Max(2, (maxY - minY) / 12));
    long sx = 0; int n = 0;
    for (int y = band; y <= maxY; y++) {
      for (int x = minX; x <= maxX; x++) {
        if (raw[y * bmp.Width + x].A < 24) continue;
        sx += x; n++;
      }
    }
    return new PointF(n == 0 ? (minX + maxX) / 2f : sx / (float)n, maxY);
  }

  static void SplitSofa(Bitmap src, out Bitmap back, out Bitmap seat, out Bitmap front) {
    back = new Bitmap(src.Width, src.Height, PixelFormat.Format32bppArgb);
    seat = new Bitmap(src.Width, src.Height, PixelFormat.Format32bppArgb);
    front = new Bitmap(src.Width, src.Height, PixelFormat.Format32bppArgb);
    var raw = Read(src);
    int minY = src.Height, maxY = 0;
    for (int i = 0; i < raw.Length; i++) {
      if (raw[i].A < 24) continue;
      int y = i / src.Width;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    int span = Math.Max(1, maxY - minY);
    int backCut = minY + (int)(span * 0.42);
    int frontCut = minY + (int)(span * 0.68);
    var b = Read(back); var s = Read(seat); var f = Read(front);
    for (int i = 0; i < raw.Length; i++) {
      if (raw[i].A < 24) continue;
      int y = i / src.Width;
      bool wood = raw[i].R > 90 && raw[i].R > raw[i].B + 25 && raw[i].G > 40 && raw[i].G < raw[i].R;
      if (wood && y > frontCut) s[i] = raw[i];
      else if (y < backCut) b[i] = raw[i];
      else if (y > frontCut) f[i] = raw[i];
      else s[i] = raw[i];
    }
    Write(back, b); Write(seat, s); Write(front, f);
  }

  static bool IsWallPixel(Color c) {
    int rg = Math.Abs(c.R - c.G);
    int gb = Math.Abs(c.G - c.B);
    int rb = Math.Abs(c.R - c.B);
    bool gray = rg < 24 && gb < 28 && rb < 32 && c.G > 68 && c.G < 220;
    bool trim = c.R > c.G - 8 && c.G > c.B - 8 && c.R > c.B + 28 && c.R > 80 && c.R < 210 && c.B < 145 && c.G < 185;
    return gray || trim;
  }

  static void SplitRoom(Bitmap src, out Bitmap wall, out Bitmap floor) {
    wall = new Bitmap(src.Width, src.Height, PixelFormat.Format32bppArgb);
    floor = new Bitmap(src.Width, src.Height, PixelFormat.Format32bppArgb);
    var raw = Read(src);
    var w = Read(wall); var f = Read(floor);
    for (int i = 0; i < raw.Length; i++) {
      if (raw[i].A < 24) continue;
      if (IsWallPixel(raw[i])) w[i] = raw[i];
      else f[i] = raw[i];
    }
    Write(wall, w); Write(floor, f);
  }

  static Bitmap MakeShadow(int w, int h) {
    var bmp = new Bitmap(w, h, PixelFormat.Format32bppArgb);
    var raw = new Color[w * h];
    for (int y = 0; y < h; y++) {
      for (int x = 0; x < w; x++) {
        double nx = (x - w / 2.0) / (w / 2.0);
        double ny = (y - h / 2.0) / (h / 2.0);
        double d = nx * nx + ny * ny;
        if (d > 1) continue;
        int a = (int)(110 * (1 - d));
        raw[y * w + x] = Color.FromArgb(a, 78, 112, 158);
      }
    }
    Write(bmp, raw);
    return bmp;
  }

  static Bitmap Fit(Bitmap src, int targetH) {
    if (targetH >= src.Height - 1) return src;
    int targetW = Math.Max(1, (int)Math.Round(src.Width * (targetH / (double)src.Height)));
    var dest = new Bitmap(targetW, targetH, PixelFormat.Format32bppArgb);
    using (var g = Graphics.FromImage(dest)) {
      g.InterpolationMode = InterpolationMode.NearestNeighbor;
      g.PixelOffsetMode = PixelOffsetMode.Half;
      g.DrawImage(src, 0, 0, targetW, targetH);
    }
    return dest;
  }

  static Bitmap LoadPng(string path) {
    using (var raw = new Bitmap(path)) return Copy(raw);
  }

  static Bitmap LoadJpeg(string path) {
    using (var raw = new Bitmap(path)) {
      var bmp = Copy(raw);
      var pix = Read(bmp);
      int cr = pix[0].R, cg = pix[0].G, cb = pix[0].B;
      for (int i = 0; i < pix.Length; i++) {
        int dist = Math.Abs(pix[i].R - cr) + Math.Abs(pix[i].G - cg) + Math.Abs(pix[i].B - cb);
        if (dist < 56) pix[i] = Color.FromArgb(0, pix[i]);
      }
      Write(bmp, pix);
      return bmp;
    }
  }

  static Bitmap Clean(Bitmap src, bool keepFloorBlue = false) {
    var pix = Read(src);
    for (int pass = 0; pass < 2; pass++) {
      var next = (Color[])pix.Clone();
      for (int y = 1; y < src.Height - 1; y++) {
        for (int x = 1; x < src.Width - 1; x++) {
          int i = y * src.Width + x;
          if (pix[i].A < 24) continue;
          bool edge = pix[i - 1].A < 24 || pix[i + 1].A < 24 || pix[i - src.Width].A < 24 || pix[i + src.Width].A < 24;
          int key = Math.Abs(pix[i].R - 68) + Math.Abs(pix[i].G - 182) + Math.Abs(pix[i].B - 234);
          bool shadow = pix[i].B > 148 && pix[i].G > 110 && pix[i].R < 155 && pix[i].B > pix[i].R + 20 && pix[i].B + 6 >= pix[i].G;
          bool fringe = edge && (key < 130 || (pix[i].B > 130 && pix[i].B > pix[i].R + 12));
          if ((shadow && !keepFloorBlue) || fringe) next[i] = Color.FromArgb(0, pix[i]);
        }
      }
      pix = next;
    }
    Write(src, pix);
    return Crop(src);
  }

  static Bitmap Crop(Bitmap src) {
    var pix = Read(src);
    int minX = src.Width, minY = src.Height, maxX = 0, maxY = 0, n = 0;
    for (int y = 0; y < src.Height; y++) {
      for (int x = 0; x < src.Width; x++) {
        if (pix[y * src.Width + x].A < 24) continue;
        n++;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
    if (n == 0) return src;
    int pad = 2;
    minX = Math.Max(0, minX - pad); minY = Math.Max(0, minY - pad);
    maxX = Math.Min(src.Width - 1, maxX + pad); maxY = Math.Min(src.Height - 1, maxY + pad);
    var dest = new Bitmap(maxX - minX + 1, maxY - minY + 1, PixelFormat.Format32bppArgb);
    var outPix = new Color[dest.Width * dest.Height];
    for (int y = 0; y < dest.Height; y++) {
      for (int x = 0; x < dest.Width; x++) outPix[y * dest.Width + x] = pix[(minY + y) * src.Width + (minX + x)];
    }
    Write(dest, outPix);
    return dest;
  }

  static Bitmap Copy(Bitmap raw) {
    var bmp = new Bitmap(raw.Width, raw.Height, PixelFormat.Format32bppArgb);
    using (var g = Graphics.FromImage(bmp)) g.DrawImage(raw, 0, 0, raw.Width, raw.Height);
    return bmp;
  }

  static Color[] Read(Bitmap bmp) {
    var data = bmp.LockBits(new Rectangle(0, 0, bmp.Width, bmp.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
    byte[] bytes = new byte[data.Stride * bmp.Height];
    Marshal.Copy(data.Scan0, bytes, 0, bytes.Length);
    bmp.UnlockBits(data);
    var pix = new Color[bmp.Width * bmp.Height];
    for (int y = 0; y < bmp.Height; y++) {
      for (int x = 0; x < bmp.Width; x++) {
        int i = y * data.Stride + x * 4;
        pix[y * bmp.Width + x] = Color.FromArgb(bytes[i + 3], bytes[i + 2], bytes[i + 1], bytes[i]);
      }
    }
    return pix;
  }

  static void Write(Bitmap bmp, Color[] pix) {
    var data = bmp.LockBits(new Rectangle(0, 0, bmp.Width, bmp.Height), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
    byte[] bytes = new byte[data.Stride * bmp.Height];
    for (int y = 0; y < bmp.Height; y++) {
      for (int x = 0; x < bmp.Width; x++) {
        var c = pix[y * bmp.Width + x];
        int i = y * data.Stride + x * 4;
        bytes[i] = c.B; bytes[i + 1] = c.G; bytes[i + 2] = c.R; bytes[i + 3] = c.A;
      }
    }
    Marshal.Copy(bytes, 0, data.Scan0, bytes.Length);
    bmp.UnlockBits(data);
  }

  static void Save(Bitmap bmp, string name) {
    bmp.Save(name.Contains("\\") || name.Contains(":") ? name : Path.Combine(OutDir, name), ImageFormat.Png);
  }
}
