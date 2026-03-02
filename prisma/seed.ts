import { BladeMaterial, BladeType, CutMaterial, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type SeedProduct = {
  sku?: string;
  name: string;
  slug: string;
  bladeType: BladeType;
  brand: string;
  bladeMaterial: BladeMaterial;
  priceVnd: number;
  inStock: boolean;
  stockQty: number;
  description: string;
  specsJson: Record<string, unknown>;
  diameterMm?: number;
  boreMm?: number;
  thicknessMm?: number;
  teethCount?: number;
  lengthMm?: number;
  widthMm?: number;
  tpi?: string;
  cutMaterials: CutMaterial[];
};

function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const brands = ["Bahco", "Lenox", "Amada", "Kanefusa", "Morse"];

const bandProducts: SeedProduct[] = [
  {
    name: "Bi-Metal M42 2360x20x0.9mm 4/6 TPI",
    slug: slugify("bi-metal-m42-2360x20x0-9mm-4-6-tpi"),
    bladeType: BladeType.BAND,
    brand: "Lenox",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 540000,
    inStock: true,
    stockQty: 36,
    description: "Lưỡi cưa vòng M42 bước răng biến thiên, phù hợp cắt thép carbon và inox ống/hộp.",
    specsJson: { series: "M42", variablePitch: true, machineClass: "Semi-auto band saw" },
    lengthMm: 2360,
    widthMm: 20,
    thicknessMm: 0.9,
    tpi: "4/6",
    cutMaterials: [CutMaterial.STEEL, CutMaterial.STAINLESS]
  },
  {
    name: "Bi-Metal M42 2360x20x0.9mm 8/12 TPI",
    slug: slugify("bi-metal-m42-2360x20x0-9mm-8-12-tpi"),
    bladeType: BladeType.BAND,
    brand: "Bahco",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 560000,
    inStock: true,
    stockQty: 30,
    description: "Bước răng 8/12 TPI tối ưu cắt vật liệu thành mỏng, bavia thấp, ổn định đường cắt.",
    specsJson: { series: "M42", variablePitch: true, antiVibration: true },
    lengthMm: 2360,
    widthMm: 20,
    thicknessMm: 0.9,
    tpi: "8/12",
    cutMaterials: [CutMaterial.STEEL, CutMaterial.STAINLESS]
  },
  {
    name: "Bi-Metal M42 3607x27x0.9mm 10/14 TPI",
    slug: slugify("bi-metal-m42-3607x27x0-9mm-10-14-tpi"),
    bladeType: BladeType.BAND,
    brand: "Morse",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 780000,
    inStock: true,
    stockQty: 18,
    description: "Dùng cho profile thép mỏng và ống inox nhỏ, hạn chế rung khi cắt bó.",
    specsJson: { series: "M42", variablePitch: true, target: "Thin-wall profile" },
    lengthMm: 3607,
    widthMm: 27,
    thicknessMm: 0.9,
    tpi: "10/14",
    cutMaterials: [CutMaterial.STAINLESS, CutMaterial.STEEL]
  },
  {
    name: "Bi-Metal M42 4590x27x0.9mm 14 TPI",
    slug: slugify("bi-metal-m42-4590x27x0-9mm-14-tpi"),
    bladeType: BladeType.BAND,
    brand: "Amada",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 1020000,
    inStock: true,
    stockQty: 15,
    description: "Răng mịn 14 TPI phù hợp nhôm và hợp kim nhẹ, bề mặt cắt sạch.",
    specsJson: { series: "M42", variablePitch: false, target: "Light alloys and aluminum" },
    lengthMm: 4590,
    widthMm: 27,
    thicknessMm: 0.9,
    tpi: "14",
    cutMaterials: [CutMaterial.ALUMINUM]
  },
  {
    name: "Bi-Metal M51 5000x41x1.3mm 3/4 TPI Heavy Duty",
    slug: slugify("bi-metal-m51-5000x41x1-3mm-3-4-tpi-heavy-duty"),
    bladeType: BladeType.BAND,
    brand: "Lenox",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 1680000,
    inStock: true,
    stockQty: 10,
    description: "Bản rộng 41mm cho máy công suất lớn, cắt đặc thép dày ổn định.",
    specsJson: { series: "M51", variablePitch: true, heavySolidCutting: true },
    lengthMm: 5000,
    widthMm: 41,
    thicknessMm: 1.3,
    tpi: "3/4",
    cutMaterials: [CutMaterial.STEEL, CutMaterial.CAST_IRON]
  },
  {
    name: "Bi-Metal M42 3607x20x0.9mm 6/10 TPI",
    slug: slugify("bi-metal-m42-3607x20x0-9mm-6-10-tpi"),
    bladeType: BladeType.BAND,
    brand: "Bahco",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 720000,
    inStock: true,
    stockQty: 22,
    description: "Thiết kế pitch biến thiên giúp cắt đa dạng tiết diện thép hộp và tròn đặc vừa.",
    specsJson: { series: "M42", variablePitch: true, targetSize: "30-120mm" },
    lengthMm: 3607,
    widthMm: 20,
    thicknessMm: 0.9,
    tpi: "6/10",
    cutMaterials: [CutMaterial.STEEL]
  },
  {
    name: "Bi-Metal M42 4590x27x0.9mm 4/6 TPI",
    slug: slugify("bi-metal-m42-4590x27x0-9mm-4-6-tpi"),
    bladeType: BladeType.BAND,
    brand: "Morse",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 980000,
    inStock: false,
    stockQty: 0,
    description: "Lưỡi tiêu chuẩn nhà xưởng cắt phôi thép vừa và dày, độ bền răng cao.",
    specsJson: { series: "M42", variablePitch: true, coolantRecommended: true },
    lengthMm: 4590,
    widthMm: 27,
    thicknessMm: 0.9,
    tpi: "4/6",
    cutMaterials: [CutMaterial.STEEL, CutMaterial.CAST_IRON]
  },
  {
    name: "Bi-Metal M42 5000x27x0.9mm 8/12 TPI",
    slug: slugify("bi-metal-m42-5000x27x0-9mm-8-12-tpi"),
    bladeType: BladeType.BAND,
    brand: "Amada",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 1210000,
    inStock: true,
    stockQty: 12,
    description: "Cắt inox ống mỏng và profile với bề mặt cắt tốt, tuổi thọ ổn định.",
    specsJson: { series: "M42", variablePitch: true, target: "Stainless tubing" },
    lengthMm: 5000,
    widthMm: 27,
    thicknessMm: 0.9,
    tpi: "8/12",
    cutMaterials: [CutMaterial.STAINLESS]
  },
  {
    name: "Bi-Metal M51 3607x27x0.9mm 3/4 TPI",
    slug: slugify("bi-metal-m51-3607x27x0-9mm-3-4-tpi"),
    bladeType: BladeType.BAND,
    brand: "Lenox",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 890000,
    inStock: true,
    stockQty: 20,
    description: "M51 edge cho thép cứng và hợp kim, tải cắt nặng, kháng mẻ răng tốt.",
    specsJson: { series: "M51", variablePitch: true, hardnessSupportHrc: 45 },
    lengthMm: 3607,
    widthMm: 27,
    thicknessMm: 0.9,
    tpi: "3/4",
    cutMaterials: [CutMaterial.STEEL, CutMaterial.CAST_IRON]
  },
  {
    name: "Bi-Metal M42 2360x13x0.9mm 10/14 TPI",
    slug: slugify("bi-metal-m42-2360x13x0-9mm-10-14-tpi"),
    bladeType: BladeType.BAND,
    brand: "Bahco",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 430000,
    inStock: true,
    stockQty: 44,
    description: "Kích thước nhỏ cho máy cưa vòng mini, cắt ống mỏng inox/thép nhẹ.",
    specsJson: { series: "M42", variablePitch: true, machineClass: "Small workshop saw" },
    lengthMm: 2360,
    widthMm: 13,
    thicknessMm: 0.9,
    tpi: "10/14",
    cutMaterials: [CutMaterial.STEEL, CutMaterial.STAINLESS]
  },
  {
    name: "Bi-Metal M42 5000x41x1.3mm 4/6 TPI",
    slug: slugify("bi-metal-m42-5000x41x1-3mm-4-6-tpi"),
    bladeType: BladeType.BAND,
    brand: "Amada",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 1620000,
    inStock: true,
    stockQty: 9,
    description: "Lưỡi bản lớn cho xưởng kết cấu thép, cắt ổn định trên tiết diện lớn.",
    specsJson: { series: "M42", variablePitch: true, structuralSteelCutting: true },
    lengthMm: 5000,
    widthMm: 41,
    thicknessMm: 1.3,
    tpi: "4/6",
    cutMaterials: [CutMaterial.STEEL]
  },
  {
    name: "Bi-Metal M42 4590x20x0.9mm 6/10 TPI",
    slug: slugify("bi-metal-m42-4590x20x0-9mm-6-10-tpi"),
    bladeType: BladeType.BAND,
    brand: "Morse",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 930000,
    inStock: false,
    stockQty: 0,
    description: "Đa dụng cho thép profile và thép đặc vừa, lựa chọn kinh tế cho sản xuất liên tục.",
    specsJson: { series: "M42", variablePitch: true, allRounder: true },
    lengthMm: 4590,
    widthMm: 20,
    thicknessMm: 0.9,
    tpi: "6/10",
    cutMaterials: [CutMaterial.STEEL, CutMaterial.CAST_IRON]
  },
  {
    name: "Bi-Metal M42 5000x27x0.9mm 10/14 TPI",
    slug: slugify("bi-metal-m42-5000x27x0-9mm-10-14-tpi"),
    bladeType: BladeType.BAND,
    brand: "Bahco",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 1260000,
    inStock: true,
    stockQty: 11,
    description: "Răng mịn cho ống mỏng và thanh nhỏ, giảm rung trên máy tốc độ cao.",
    specsJson: { series: "M42", variablePitch: true, highSpeedLine: true },
    lengthMm: 5000,
    widthMm: 27,
    thicknessMm: 0.9,
    tpi: "10/14",
    cutMaterials: [CutMaterial.STAINLESS, CutMaterial.ALUMINUM]
  },
  {
    name: "Bi-Metal M51 4590x41x1.3mm 3/4 TPI",
    slug: slugify("bi-metal-m51-4590x41x1-3mm-3-4-tpi"),
    bladeType: BladeType.BAND,
    brand: "Lenox",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 1710000,
    inStock: true,
    stockQty: 7,
    description: "M51 chuyên cắt thép hợp kim và phôi lớn, tuổi thọ cao trong môi trường tải nặng.",
    specsJson: { series: "M51", variablePitch: true, heavyIndustry: true },
    lengthMm: 4590,
    widthMm: 41,
    thicknessMm: 1.3,
    tpi: "3/4",
    cutMaterials: [CutMaterial.STEEL, CutMaterial.CAST_IRON]
  },
  {
    name: "Bi-Metal M42 3607x13x0.9mm 8/12 TPI",
    slug: slugify("bi-metal-m42-3607x13x0-9mm-8-12-tpi"),
    bladeType: BladeType.BAND,
    brand: "Amada",
    bladeMaterial: BladeMaterial.BI_METAL,
    priceVnd: 610000,
    inStock: true,
    stockQty: 28,
    description: "Bản 13mm cho máy nhỏ cắt inox mỏng và nhôm profile, đường cắt êm.",
    specsJson: { series: "M42", variablePitch: true, lowNoise: true },
    lengthMm: 3607,
    widthMm: 13,
    thicknessMm: 0.9,
    tpi: "8/12",
    cutMaterials: [CutMaterial.STAINLESS, CutMaterial.ALUMINUM]
  }
];

const circularProducts: SeedProduct[] = [
  {
    name: "TCT 355x2.8x25.4mm 80T Inox Cutting",
    slug: slugify("tct-355x2-8x25-4mm-80t-inox-cutting"),
    bladeType: BladeType.CIRCULAR,
    brand: "Kanefusa",
    bladeMaterial: BladeMaterial.TCT,
    priceVnd: 1850000,
    inStock: true,
    stockQty: 16,
    description: "Lưỡi cưa đĩa TCT chuyên inox, giảm cháy cạnh, phù hợp máy cắt ống inox công nghiệp.",
    specsJson: { coating: "TiN", hookAngle: 0, application: "Stainless tube" },
    diameterMm: 355,
    boreMm: 25.4,
    thicknessMm: 2.8,
    teethCount: 80,
    cutMaterials: [CutMaterial.STAINLESS]
  },
  {
    name: "HSS 315x2.5x32mm 100T Steel Pipe",
    slug: slugify("hss-315x2-5x32mm-100t-steel-pipe"),
    bladeType: BladeType.CIRCULAR,
    brand: "Morse",
    bladeMaterial: BladeMaterial.HSS,
    priceVnd: 1320000,
    inStock: true,
    stockQty: 24,
    description: "Lưỡi HSS cho máy cắt ống thép, bền nhiệt tốt, mài lại được nhiều lần.",
    specsJson: { coating: "Steam oxide", resharpenable: true, machine: "Cold saw" },
    diameterMm: 315,
    boreMm: 32,
    thicknessMm: 2.5,
    teethCount: 100,
    cutMaterials: [CutMaterial.STEEL]
  },
  {
    name: "TCT 305x2.4x25.4mm 60T Aluminum",
    slug: slugify("tct-305x2-4x25-4mm-60t-aluminum"),
    bladeType: BladeType.CIRCULAR,
    brand: "Kanefusa",
    bladeMaterial: BladeMaterial.TCT,
    priceVnd: 1180000,
    inStock: true,
    stockQty: 20,
    description: "Răng TCG tối ưu cắt nhôm thanh định hình, bề mặt cắt sáng và ít ba via.",
    specsJson: { toothGeometry: "TCG", antiChip: true, feed: "High" },
    diameterMm: 305,
    boreMm: 25.4,
    thicknessMm: 2.4,
    teethCount: 60,
    cutMaterials: [CutMaterial.ALUMINUM]
  },
  {
    name: "Carbide 405x3.2x32mm 84T Heavy Steel",
    slug: slugify("carbide-405x3-2x32mm-84t-heavy-steel"),
    bladeType: BladeType.CIRCULAR,
    brand: "Amada",
    bladeMaterial: BladeMaterial.CARBIDE,
    priceVnd: 2780000,
    inStock: true,
    stockQty: 8,
    description: "Lưỡi carbide cắt thép nặng cho line tự động, ổn định ở chu kỳ tải lớn.",
    specsJson: { coating: "AlTiN", machineClass: "Automatic line", duty: "Heavy" },
    diameterMm: 405,
    boreMm: 32,
    thicknessMm: 3.2,
    teethCount: 84,
    cutMaterials: [CutMaterial.STEEL, CutMaterial.CAST_IRON]
  },
  {
    name: "TCT 255x2.0x25.4mm 40T General Steel",
    slug: slugify("tct-255x2-0x25-4mm-40t-general-steel"),
    bladeType: BladeType.CIRCULAR,
    brand: "Bahco",
    bladeMaterial: BladeMaterial.TCT,
    priceVnd: 760000,
    inStock: true,
    stockQty: 32,
    description: "Lưỡi đĩa kinh tế cho thép hộp mỏng và trung bình, phù hợp xưởng gia công vừa.",
    specsJson: { application: "General steel", chipControl: "Standard" },
    diameterMm: 255,
    boreMm: 25.4,
    thicknessMm: 2,
    teethCount: 40,
    cutMaterials: [CutMaterial.STEEL]
  },
  {
    name: "HSS 355x3.0x32mm 120T Precision Tube",
    slug: slugify("hss-355x3-0x32mm-120t-precision-tube"),
    bladeType: BladeType.CIRCULAR,
    brand: "Lenox",
    bladeMaterial: BladeMaterial.HSS,
    priceVnd: 1960000,
    inStock: false,
    stockQty: 0,
    description: "Răng dày 120T cho cắt ống mỏng yêu cầu độ mịn cao và sai số thấp.",
    specsJson: { resharpenable: true, qualityClass: "Precision" },
    diameterMm: 355,
    boreMm: 32,
    thicknessMm: 3,
    teethCount: 120,
    cutMaterials: [CutMaterial.STEEL, CutMaterial.STAINLESS]
  },
  {
    name: "TCT 355x2.6x25.4mm 72T Stainless Profile",
    slug: slugify("tct-355x2-6x25-4mm-72t-stainless-profile"),
    bladeType: BladeType.CIRCULAR,
    brand: "Kanefusa",
    bladeMaterial: BladeMaterial.TCT,
    priceVnd: 1730000,
    inStock: true,
    stockQty: 14,
    description: "Dành cho inox hộp và thanh V/U, cân bằng tốc độ cắt và tuổi thọ lưỡi.",
    specsJson: { geometry: "ATB", coolantSuggested: true },
    diameterMm: 355,
    boreMm: 25.4,
    thicknessMm: 2.6,
    teethCount: 72,
    cutMaterials: [CutMaterial.STAINLESS]
  },
  {
    name: "Carbide 305x2.5x32mm 56T Cast Iron",
    slug: slugify("carbide-305x2-5x32mm-56t-cast-iron"),
    bladeType: BladeType.CIRCULAR,
    brand: "Amada",
    bladeMaterial: BladeMaterial.CARBIDE,
    priceVnd: 1490000,
    inStock: true,
    stockQty: 13,
    description: "Lưỡi chuyên cắt gang và thép đúc có tạp chất, độ bền cạnh cắt cao.",
    specsJson: { wearResistance: "High", target: "Cast iron billets" },
    diameterMm: 305,
    boreMm: 32,
    thicknessMm: 2.5,
    teethCount: 56,
    cutMaterials: [CutMaterial.CAST_IRON]
  },
  {
    name: "TCT 405x3.5x32mm 96T Stainless Tube",
    slug: slugify("tct-405x3-5x32mm-96t-stainless-tube"),
    bladeType: BladeType.CIRCULAR,
    brand: "Lenox",
    bladeMaterial: BladeMaterial.TCT,
    priceVnd: 2890000,
    inStock: true,
    stockQty: 6,
    description: "Lưỡi đường kính lớn cho máy cắt inox đường kính to, bề mặt cắt sáng.",
    specsJson: { machineClass: "Large cold saw", premium: true },
    diameterMm: 405,
    boreMm: 32,
    thicknessMm: 3.5,
    teethCount: 96,
    cutMaterials: [CutMaterial.STAINLESS]
  },
  {
    name: "HSS 255x2.2x25.4mm 80T Multi Material",
    slug: slugify("hss-255x2-2x25-4mm-80t-multi-material"),
    bladeType: BladeType.CIRCULAR,
    brand: "Bahco",
    bladeMaterial: BladeMaterial.HSS,
    priceVnd: 890000,
    inStock: true,
    stockQty: 26,
    description: "Lưỡi HSS đa dụng cho thép mỏng và nhôm, lựa chọn kinh tế cho xưởng gia công hỗn hợp.",
    specsJson: { multiPurpose: true, resharpenable: true },
    diameterMm: 255,
    boreMm: 25.4,
    thicknessMm: 2.2,
    teethCount: 80,
    cutMaterials: [CutMaterial.STEEL, CutMaterial.ALUMINUM]
  }
];

const blogPosts = [
  {
    slug: "cach-chon-tpi-luoi-cua-vong-cho-thep",
    title: "Cách chọn TPI lưỡi cưa vòng cho thép đặc và thép ống",
    excerpt: "Hướng dẫn thực tế cách chọn bước răng 3/4, 4/6, 6/10, 8/12, 10/14 theo tiết diện vật liệu.",
    content:
      "Quy tắc nhanh: càng ít răng càng phù hợp phôi dày. Với ống thành mỏng, dùng TPI cao để tránh mẻ răng. Bước răng biến thiên giúp giảm rung và mở rộng dải ứng dụng.",
    metaTitle: "Chọn TPI lưỡi cưa vòng cho thép | Hướng dẫn thực tế",
    metaDescription: "Bảng chọn TPI theo độ dày vật liệu và loại phôi thép trong sản xuất cơ khí."
  },
  {
    slug: "luoi-cua-dia-tct-va-hss-khac-nhau-the-nao",
    title: "Lưỡi cưa đĩa TCT và HSS khác nhau thế nào?",
    excerpt: "So sánh nhanh theo độ bền nhiệt, độ sắc, khả năng mài lại và chi phí vận hành.",
    content:
      "TCT phù hợp tốc độ cao, bề mặt cắt đẹp, đặc biệt với inox/nhôm. HSS linh hoạt, mài lại nhiều lần, phù hợp xưởng cần tối ưu chi phí vòng đời.",
    metaTitle: "So sánh lưỡi cưa đĩa TCT vs HSS",
    metaDescription: "Phân tích ưu nhược điểm TCT và HSS cho cắt thép, inox, nhôm."
  },
  {
    slug: "5-loi-van-hanh-lam-giam-tuoi-tho-luoi-cua",
    title: "5 lỗi vận hành làm giảm tuổi thọ lưỡi cưa công nghiệp",
    excerpt: "Những lỗi phổ biến: sai tốc độ, thiếu tưới nguội, kẹp phôi không ổn định và chạy rà không đúng.",
    content:
      "Tuổi thọ lưỡi cưa phụ thuộc lớn vào chế độ chạy rà ban đầu, tốc độ cắt/phay phoi hợp lý và lưu lượng làm mát. Kiểm tra định kỳ hệ thống kẹp phôi giúp giảm rung và gãy răng.",
    metaTitle: "5 lỗi làm giảm tuổi thọ lưỡi cưa công nghiệp",
    metaDescription: "Checklist kỹ thuật vận hành giúp tăng tuổi thọ lưỡi cưa trong nhà máy."
  }
];

async function main() {
  await prisma.quoteItem.deleteMany();
  await prisma.quote.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productCutMaterial.deleteMany();
  await prisma.product.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.blogPost.deleteMany();

  const brandRecords = await Promise.all(
    brands.map((name) =>
      prisma.brand.create({
        data: {
          name,
          slug: slugify(name)
        }
      })
    )
  );

  const brandMap = new Map(brandRecords.map((brand) => [brand.name, brand.id]));
  const allProducts = [...bandProducts, ...circularProducts];

  for (const [index, item] of allProducts.entries()) {
    const brandId = brandMap.get(item.brand);
    if (!brandId) {
      throw new Error(`Brand not found for product ${item.name}`);
    }

    await prisma.product.create({
      data: {
        sku: item.sku ?? `SKU-${String(index + 1).padStart(4, "0")}`,
        slug: item.slug,
        name: item.name,
        bladeType: item.bladeType,
        brandId,
        bladeMaterial: item.bladeMaterial,
        priceVnd: item.priceVnd,
        inStock: item.inStock,
        stockQty: item.stockQty,
        description: item.description,
        specsJson: item.specsJson,
        diameterMm: item.diameterMm,
        boreMm: item.boreMm,
        thicknessMm: item.thicknessMm,
        teethCount: item.teethCount,
        lengthMm: item.lengthMm,
        widthMm: item.widthMm,
        tpi: item.tpi,
        images: {
          create: [
            {
              url: `https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80&sig=${index + 1}`,
              alt: `${item.name} - image 1`,
              sortOrder: 1
            },
            {
              url: `https://images.unsplash.com/photo-1581091870622-2b4f8f7ddc1f?auto=format&fit=crop&w=1200&q=80&sig=${index + 101}`,
              alt: `${item.name} - image 2`,
              sortOrder: 2
            }
          ]
        },
        cutMaterials: {
          create: item.cutMaterials.map((cutMaterial) => ({ cutMaterial }))
        }
      }
    });
  }

  await prisma.blogPost.createMany({
    data: blogPosts
  });

  console.log(`Seeded ${brandRecords.length} brands, ${allProducts.length} products, ${blogPosts.length} blog posts.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
