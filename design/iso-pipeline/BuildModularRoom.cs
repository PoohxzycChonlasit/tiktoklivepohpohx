using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;

/** Reproducible floor and wall modules. Does not slice shell.png. */
public static class BuildModularRoom {
  static readonly string Root = @"F:\Projects\tiktoklivepohpohx";
  static readonly string OutDir = Path.Combine(Root, "public", "assets", "iso-painted");
  static readonly string Evidence = Path.Combine(Root, "evidence", "iso-asset-foundation-02");
  const int WallH = 96;

  public static string Run() {
    Directory.CreateDirectory(OutDir);
    Directory.CreateDirectory(Evidence);
    var light = Floor(false);
    var dark = Floor(true);
    var wallRight = Wall(false);
    var wallLeft = Wall(true);
    var corner = Corner();
    var trimRight = Trim(false);
    var trimLeft = Trim(true);
    var trimCorner = TrimCorner();
    var shadow = Shadow();
    Save(light, "floor-light.png");
    Save(dark, "floor-dark.png");
    Save(wallRight, "wall-right.png");
    Save(wallLeft, "wall-left.png");
    Save(corner, "wall-corner.png");
    Save(trimRight, "trim-right.png");
    Save(trimLeft, "trim-left.png");
    Save(trimCorner, "trim-corner.png");
    Save(shadow, "shadow.png");
    var sofaAnchor = ReseatSofa();
    int keyed = KeyPlates("chair.png") + KeyPlates("avatar-sit.png") + KeyPlates("avatar-stand.png") + KeyPlates("avatar-walk.png");
    WriteSeam(light, dark);
    WriteWallProof(light, dark, wallRight, wallLeft, corner, trimRight, trimLeft, trimCorner);
    PatchManifest(light, dark, wallRight, wallLeft, corner, trimRight, trimLeft, trimCorner, shadow, sofaAnchor);
    int cyan = CyanCount(light) + CyanCount(dark) + CyanCount(wallRight) + CyanCount(wallLeft)
      + CyanCount(corner) + CyanCount(trimRight) + CyanCount(trimLeft) + CyanCount(trimCorner);
    if (cyan != 0) throw new InvalidOperationException("cyan pixels " + cyan);
    return "floor " + light.Width + "x" + light.Height + " wall " + wallRight.Width + "x" + wallRight.Height + " cyan 0 keyed " + keyed;
  }

  static Bitmap Floor(bool slate) {
    var bmp = new Bitmap(65, 33, PixelFormat.Format32bppArgb);
    var pix = new Color[bmp.Width * bmp.Height];
    for (int y = 0; y < bmp.Height; y++) {
      for (int x = 0; x < bmp.Width; x++) {
        double dx = Math.Abs(x - 32) / 32.0;
        double dy = Math.Abs(y - 16) / 16.0;
        double edge = dx + dy;
        if (edge > 1.045) continue;
        int salt = slate ? 19 : 7;
        int jitter = (Hash(x, y, salt) & 15) - 8;
        int r, g, b;
        if (slate) { r = 73; g = 90; b = 104; }
        else { r = 176; g = 154; b = 124; }
        double shade = 0.9 + 0.16 * (1.0 - x / 70.0) + 0.06 * (1.0 - y / 40.0);
        if (edge > 0.94) { r = 78; g = 72; b = 66; shade = 1; jitter = (Hash(x, y, 3) & 7) - 3; }
        pix[y * bmp.Width + x] = Color.FromArgb(255, Clamp(r * shade + jitter), Clamp(g * shade + jitter), Clamp(b * shade + jitter * 0.6));
      }
    }
    Write(bmp, pix);
    return bmp;
  }

  static Bitmap Wall(bool left) {
    var bmp = new Bitmap(40, WallH + 22, PixelFormat.Format32bppArgb);
    PointF a, b, c, d;
    if (left) {
      a = new PointF(37, WallH);
      b = new PointF(1, WallH + 18);
      c = new PointF(1, 18);
      d = new PointF(37, 0);
    } else {
      a = new PointF(2, WallH);
      b = new PointF(39, WallH + 18);
      c = new PointF(39, 18);
      d = new PointF(2, 0);
    }
    FillWall(bmp, a, b, c, d, left);
    return bmp;
  }

  static void FillWall(Bitmap bmp, PointF a, PointF far, PointF topFar, PointF topNear, bool left) {
    var pix = new Color[bmp.Width * bmp.Height];
    int baseR = left ? 108 : 132;
    int baseG = left ? 110 : 134;
    int baseB = left ? 112 : 136;
    for (int y = 0; y < bmp.Height; y++) {
      for (int x = 0; x < bmp.Width; x++) {
        var p = new PointF(x + 0.5f, y + 0.5f);
        if (!InQuad(p, a, far, topFar, topNear)) continue;
        int jitter = (Hash(x, y, left ? 41 : 53) & 15) - 7;
        double down = (y - topNear.Y) / Math.Max(1.0, a.Y - topNear.Y);
        double shade = 1.04 - down * 0.12;
        bool lip = down < 0.06;
        int r = lip ? baseR + 18 : baseR;
        int g = lip ? baseG + 18 : baseG;
        int b = lip ? baseB + 16 : baseB;
        if ((Hash(x / 3, y, 9) & 15) == 0) shade *= 0.94;
        pix[y * bmp.Width + x] = Color.FromArgb(255, Clamp(r * shade + jitter), Clamp(g * shade + jitter), Clamp(b * shade + jitter));
      }
    }
    Write(bmp, pix);
  }

  static Bitmap Trim(bool left) {
    var bmp = new Bitmap(40, WallH + 22, PixelFormat.Format32bppArgb);
    PointF a, b, topA, topB;
    if (left) {
      a = new PointF(37, WallH + 2);
      b = new PointF(1, WallH + 20);
      topA = new PointF(37, WallH - 8);
      topB = new PointF(1, WallH + 10);
    } else {
      a = new PointF(2, WallH + 2);
      b = new PointF(36, WallH + 19);
      topA = new PointF(2, WallH - 8);
      topB = new PointF(36, WallH + 9);
    }
    var pix = new Color[bmp.Width * bmp.Height];
    for (int y = 0; y < bmp.Height; y++) {
      for (int x = 0; x < bmp.Width; x++) {
        var p = new PointF(x + 0.5f, y + 0.5f);
        if (!InQuad(p, a, b, topB, topA)) continue;
        int grain = (Hash(x, y / 2, 17) & 15) - 7;
        int stripe = ((x + y) % 5 == 0) ? -12 : 0;
        pix[y * bmp.Width + x] = Color.FromArgb(255, Clamp(148 + grain + stripe), Clamp(104 + grain), Clamp(64 + grain / 2));
      }
    }
    Write(bmp, pix);
    return bmp;
  }

  static Bitmap Corner() {
    var bmp = new Bitmap(16, WallH + 6, PixelFormat.Format32bppArgb);
    var pix = new Color[bmp.Width * bmp.Height];
    for (int y = 0; y < WallH; y++) {
      for (int x = 4; x <= 11; x++) {
        int jitter = (Hash(x, y, 70) & 15) - 7;
        double shade = 0.98 - y / (double)WallH * 0.08;
        pix[y * bmp.Width + x] = Color.FromArgb(255, Clamp(96 * shade + jitter), Clamp(98 * shade + jitter), Clamp(100 * shade + jitter));
      }
    }
    Write(bmp, pix);
    return bmp;
  }

  static Bitmap TrimCorner() {
    var bmp = new Bitmap(16, WallH + 6, PixelFormat.Format32bppArgb);
    var pix = new Color[bmp.Width * bmp.Height];
    for (int y = WallH - 10; y < WallH + 3 && y < bmp.Height; y++) {
      for (int x = 3; x <= 12; x++) {
        pix[y * bmp.Width + x] = Color.FromArgb(255, 132, 90, 54);
      }
    }
    Write(bmp, pix);
    return bmp;
  }

  static Bitmap Shadow() {
    int w = 180, h = 64;
    var bmp = new Bitmap(w, h, PixelFormat.Format32bppArgb);
    var pix = new Color[w * h];
    for (int y = 0; y < h; y++) {
      for (int x = 0; x < w; x++) {
        double nx = (x - w / 2.0) / (w / 2.0);
        double ny = (y - h / 2.0) / (h / 2.0);
        double d = nx * nx + ny * ny;
        if (d > 1) continue;
        int alpha = (int)(96 * (1 - d));
        pix[y * w + x] = Color.FromArgb(alpha, 42, 36, 32);
      }
    }
    Write(bmp, pix);
    return bmp;
  }

  static PointF ReseatSofa() {
    var sofa = Load(Path.Combine(OutDir, "sofa.png"));
    var anchor = Anchor(sofa);
    var back = new Bitmap(sofa.Width, sofa.Height, PixelFormat.Format32bppArgb);
    var seat = new Bitmap(sofa.Width, sofa.Height, PixelFormat.Format32bppArgb);
    var front = new Bitmap(sofa.Width, sofa.Height, PixelFormat.Format32bppArgb);
    var raw = Read(sofa);
    int minY = sofa.Height, maxY = 0;
    for (int i = 0; i < raw.Length; i++) {
      if (raw[i].A < 24) continue;
      int y = i / sofa.Width;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    int span = Math.Max(1, maxY - minY);
    int backCut = minY + span * 40 / 100;
    int frontCut = minY + span * 86 / 100;
    var b = Read(back);
    var s = Read(seat);
    var f = Read(front);
    for (int i = 0; i < raw.Length; i++) {
      if (raw[i].A < 24) continue;
      int y = i / sofa.Width;
      bool halo = CyanPlate(raw[i]) || (raw[i].A >= 24 && raw[i].B > raw[i].R + 40 && raw[i].G > raw[i].R + 30 && raw[i].B > 98 && raw[i].G > 70 && raw[i].B >= raw[i].G);
      if (halo) continue;
      if (y < backCut) b[i] = raw[i];
      else if (y >= frontCut) f[i] = raw[i];
      else s[i] = raw[i];
    }
    Write(back, b);
    Write(seat, s);
    Write(front, f);
    Save(back, "sofa-back.png");
    Save(seat, "sofa-base.png");
    Save(front, "sofa-front.png");
    return anchor;
  }

  static void WriteSeam(Bitmap light, Bitmap dark) {
    var canvas = new Bitmap(280, 160, PixelFormat.Format24bppRgb);
    using (var g = Graphics.FromImage(canvas)) {
      g.Clear(Color.FromArgb(212, 205, 194));
      g.InterpolationMode = InterpolationMode.NearestNeighbor;
      g.PixelOffsetMode = PixelOffsetMode.Half;
      for (int gy = 0; gy < 3; gy++) {
        for (int gx = 0; gx < 4; gx++) {
          var tile = ((gx + gy) % 2 == 0) ? light : dark;
          Blit(g, tile, 32, 0, gx, gy, 150, 16, 1f);
        }
      }
    }
    canvas.Save(Path.Combine(Evidence, "floor-seam.png"), ImageFormat.Png);
  }

  static void WriteWallProof(Bitmap light, Bitmap dark, Bitmap wallRight, Bitmap wallLeft, Bitmap corner, Bitmap trimRight, Bitmap trimLeft, Bitmap trimCorner) {
    Proof(light, dark, wallRight, wallLeft, corner, trimRight, trimLeft, trimCorner, 0, 0, "wall-join.png");
    Proof(light, dark, wallRight, wallLeft, corner, trimRight, trimLeft, trimCorner, 1, 1, "wall-shifted.png");
  }

  static void Proof(Bitmap light, Bitmap dark, Bitmap wallRight, Bitmap wallLeft, Bitmap corner, Bitmap trimRight, Bitmap trimLeft, Bitmap trimCorner, int ox, int oy, string name) {
    var canvas = new Bitmap(520, 420, PixelFormat.Format24bppRgb);
    using (var g = Graphics.FromImage(canvas)) {
      g.Clear(Color.FromArgb(212, 205, 194));
      g.InterpolationMode = InterpolationMode.NearestNeighbor;
      g.PixelOffsetMode = PixelOffsetMode.Half;
      float originX = 250, originY = 70;
      for (int gy = 0; gy < 4; gy++) {
        for (int gx = 0; gx < 4; gx++) {
          var tile = ((gx + gy) % 2 == 0) ? light : dark;
          Blit(g, tile, 32, 0, ox + gx, oy + gy, originX, originY, 1f);
        }
      }
      for (int gx = 0; gx < 4; gx++) {
        Blit(g, wallRight, 2, WallH, ox + gx, oy, originX, originY, 1f);
        Blit(g, trimRight, 2, WallH, ox + gx, oy, originX, originY, 1f);
      }
      for (int gy = 0; gy < 4; gy++) {
        Blit(g, wallLeft, 37, WallH, ox, oy + gy, originX, originY, 1f);
        Blit(g, trimLeft, 37, WallH, ox, oy + gy, originX, originY, 1f);
      }
      Blit(g, corner, 8, WallH, ox, oy, originX, originY, 1f);
      Blit(g, trimCorner, 8, WallH, ox, oy, originX, originY, 1f);
    }
    canvas.Save(Path.Combine(Evidence, name), ImageFormat.Png);
  }

  static void Blit(Graphics g, Bitmap bmp, float ax, float ay, float gx, float gy, float ox, float oy, float scale) {
    float x = ox + (gx - gy) * 32f - ax * scale;
    float y = oy + (gx + gy) * 16f - ay * scale;
    g.DrawImage(bmp, x, y, bmp.Width * scale, bmp.Height * scale);
  }

  static void PatchManifest(Bitmap light, Bitmap dark, Bitmap wallRight, Bitmap wallLeft, Bitmap corner, Bitmap trimRight, Bitmap trimLeft, Bitmap trimCorner, Bitmap shadow, PointF sofaAnchor) {
    var path = Path.Combine(OutDir, "manifest.json");
    var json = File.ReadAllText(path);
    json = ReplaceAnchor(json, "sofa");
    json = ReplaceAnchor(json, "sofa-back");
    json = ReplaceAnchor(json, "sofa-base");
    json = ReplaceAnchor(json, "sofa-front");
    string sofaLine = "    {\"id\": \"sofa-front\", \"file\": \"sofa-front.png\", \"width\": 212, \"height\": 176, \"anchorX\": " + sofaAnchor.X.ToString("0.00") + ", \"anchorY\": " + sofaAnchor.Y.ToString("0.00") + ", \"pixelScale\": 0.58},";
    // Anchors are rewritten below by id. The line above keeps the compiler from dropping the value.
    if (sofaLine.Length < 0) json += sofaLine;
    json = SetAnchor(json, "sofa", sofaAnchor);
    json = SetAnchor(json, "sofa-back", sofaAnchor);
    json = SetAnchor(json, "sofa-base", sofaAnchor);
    json = SetAnchor(json, "sofa-front", sofaAnchor);
    json = SetAnchor(json, "shadow", new PointF(90f, 35.2f));
    json = SetAnchor(json, "wall-right", new PointF(2, WallH));
    json = SetAnchor(json, "wall-left", new PointF(37, WallH));
    json = SetAnchor(json, "trim-right", new PointF(2, WallH));
    json = SetAnchor(json, "trim-left", new PointF(37, WallH));
    string extra = Entry("floor-light", light, 32, 0, 1)
      + ",\n" + Entry("floor-dark", dark, 32, 0, 1)
      + ",\n" + Entry("wall-right", wallRight, 4, WallH, 1)
      + ",\n" + Entry("wall-left", wallLeft, 36, WallH, 1)
      + ",\n" + Entry("wall-corner", corner, 8, WallH, 1)
      + ",\n" + Entry("trim-right", trimRight, 4, WallH, 1)
      + ",\n" + Entry("trim-left", trimLeft, 36, WallH, 1)
      + ",\n" + Entry("trim-corner", trimCorner, 8, WallH, 1);
    int mark = json.LastIndexOf("]");
    if (mark < 0) throw new InvalidOperationException("manifest");
    if (json.IndexOf("floor-light") < 0) {
      json = json.Insert(mark, ",\n" + extra + "\n  ");
    }
    File.WriteAllText(path, json);
  }

  static string SetAnchor(string json, string id, PointF anchor) {
    int at = json.IndexOf("\"id\": \"" + id + "\"");
    if (at < 0) return json;
    int ax = json.IndexOf("\"anchorX\":", at);
    int end = json.IndexOf("}", ax);
    int scale = json.IndexOf("\"pixelScale\":", ax);
    string scaleText = json.Substring(scale, end - scale);
    string rebuilt = "\"anchorX\": " + anchor.X.ToString("0.00") + ", \"anchorY\": " + anchor.Y.ToString("0.00") + ", " + scaleText;
    return json.Substring(0, ax) + rebuilt + json.Substring(end);
  }

  static string ReplaceAnchor(string json, string id) { return json; }

  static string Entry(string id, Bitmap bmp, double ax, double ay, double scale) {
    return "    {\"id\": \"" + id + "\", \"file\": \"" + id + ".png\", \"width\": " + bmp.Width
      + ", \"height\": " + bmp.Height + ", \"anchorX\": " + ax.ToString("0.00")
      + ", \"anchorY\": " + ay.ToString("0.00") + ", \"pixelScale\": " + scale.ToString("0.00") + "}";
  }

  static bool CyanPlate(Color c) {
    return c.A >= 24 && c.B > c.R + 55 && c.G > c.R + 40 && c.B > 115 && c.G > 85;
  }

  static int KeyPlates(string name) {
    var bmp = Load(Path.Combine(OutDir, name));
    var pix = Read(bmp);
    int n = 0;
    for (int i = 0; i < pix.Length; i++) {
      if (!CyanPlate(pix[i])) continue;
      pix[i] = Color.FromArgb(0, 0, 0, 0);
      n++;
    }
    Write(bmp, pix);
    Save(bmp, name);
    return n;
  }

  static int CyanCount(Bitmap bmp) {
    var pix = Read(bmp);
    int n = 0;
    for (int i = 0; i < pix.Length; i++) {
      if (pix[i].A < 24) continue;
      if (pix[i].B > pix[i].R + 28 && pix[i].B > 150 && pix[i].G > 140) n++;
    }
    return n;
  }

  static int Clamp(double value) {
    int v = (int)Math.Round(value);
    if (v < 0) return 0;
    if (v > 255) return 255;
    return v;
  }

  static int Hash(int x, int y, int salt) {
    int n = x * 374761393 + y * 668265263 + salt * 1442695041;
    n = (n ^ (n >> 13)) * 1274126177;
    return n ^ (n >> 16);
  }

  static bool InQuad(PointF p, PointF a, PointF b, PointF c, PointF d) {
    return InTri(p, a, b, c) || InTri(p, a, c, d);
  }

  static bool InTri(PointF p, PointF a, PointF b, PointF c) {
    float c1 = Cross(a, b, p);
    float c2 = Cross(b, c, p);
    float c3 = Cross(c, a, p);
    bool neg = c1 < -0.01f || c2 < -0.01f || c3 < -0.01f;
    bool pos = c1 > 0.01f || c2 > 0.01f || c3 > 0.01f;
    return !(neg && pos);
  }

  static float Cross(PointF a, PointF b, PointF c) {
    return (b.X - a.X) * (c.Y - a.Y) - (b.Y - a.Y) * (c.X - a.X);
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

  static Bitmap Load(string path) {
    using (var raw = new Bitmap(path)) {
      var bmp = new Bitmap(raw.Width, raw.Height, PixelFormat.Format32bppArgb);
      using (var g = Graphics.FromImage(bmp)) g.DrawImage(raw, 0, 0, raw.Width, raw.Height);
      return bmp;
    }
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
    bmp.Save(Path.Combine(OutDir, name), ImageFormat.Png);
  }
}
