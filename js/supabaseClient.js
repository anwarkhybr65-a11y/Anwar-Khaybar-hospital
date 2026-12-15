import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("مفاتيح Supabase غير موجودة. تحقق من ملف .env");
}

export const supabase = createClient(supabaseUrl || "", supabaseAnonKey || "");

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value || ""));
}

function ignorableWriteError(message) {
  return /invalid input syntax|row-level security|permission denied|42501|jwt/i.test(String(message || ""));
}

const DOCTOR_BY_CLINIC = {
  ahmed: "د. أحمد",
  faten: "د. فاتن",
  sara: "د. سارة",
};

export const WITHDRAWAL_TABLES = {
  ahmed: "withdrawals_dr_ahmed",
  faten: "withdrawals_dr_faten",
  sara: "withdrawals_dr_sara",
};

function parseJson(value) {
  if (value && typeof value === "object") return value;
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!text.startsWith("{") && !text.startsWith("[")) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function clinicIdFromDoctor(name) {
  const n = String(name || "").toLowerCase();
  if (n.includes("فاتن") || n.includes("faten")) return "faten";
  if (n.includes("سارة") || n.includes("sara") || n.includes("sarah")) return "sara";
  return "ahmed";
}

function dateOnly(value) {
  if (!value) return "";
  return String(value).slice(0, 10);
}

export async function testSupabaseConnection() {
  if (!supabaseUrl || !supabaseAnonKey) {
    return { ok: false, message: "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY" };
  }
  try {
    const { error } = await supabase.auth.getSession();
    if (error) return { ok: false, message: error.message };
    return { ok: true, message: "Connected" };
  } catch (err) {
    return { ok: false, message: err.message || String(err) };
  }
}

export function mapSupplyRow(row) {
  const extra = parseJson(row.category) || {};
  const categoryIsMeta = extra && (extra.type != null || extra.price != null || extra.supplierId != null);
  return {
    id: row.id,
    category: categoryIsMeta ? extra.category || "medical" : row.category || "medical",
    itemName: row.item_name || extra.itemName || "",
    unit: row.unit || extra.unit || "",
    type: row.item_type || extra.type || "",
    supplierId: row.supplier_id || extra.supplierId || "",
    supplierName: extra.supplierName || "",
    price: Number(row.price ?? extra.price) || 0,
    stock: extra.stock == null || extra.stock === "" ? null : Number(extra.stock),
    expiryDate: extra.expiryDate || "",
    damaged: extra.damaged === true,
    updatedAt: dateOnly(row.updated_at || extra.updatedAt || row.created_at),
  };
}

export function mapVendorRow(row) {
  return {
    id: row.id,
    name: row.name || "",
    contact: row.contact || row.contact_person || "",
    phone: row.phone || "",
    email: row.email || "",
    notes: row.notes || "",
  };
}

function vendorPayload(vendor) {
  return {
    name: vendor.name || "",
    contact: vendor.contact || "",
    phone: vendor.phone || "",
    email: vendor.email || "",
    notes: vendor.notes || "",
  };
}

export function mapWithdrawalRow(row, clinicId) {
  const extra = parseJson(row.notes) || {};
  return {
    id: row.id,
    clinicId: clinicId || extra.clinicId || clinicIdFromDoctor(row.doctor_name),
    productId: row.product_id || extra.productId || "",
    productName: row.product_name || extra.productName || extra.itemName || "",
    date: dateOnly(row.withdrawal_date || extra.date),
    quantity: Number(row.quantity ?? extra.quantity ?? extra.qty) || 0,
    requester: row.requester || extra.requester || "",
    unitPrice: Number(row.unit_price ?? extra.unitPrice ?? extra.price) || 0,
  };
}

export function mapReportRow(row) {
  const extra = parseJson(row.summary) || {};
  return {
    id: row.id,
    title: row.title || extra.title || "",
    reportType: row.report_type || extra.reportType || extra.kind || "",
    clinicId: extra.clinicId || "",
    total: Number(extra.total) || 0,
    items: Array.isArray(extra.items) ? extra.items : [],
    createdAt: row.created_at || extra.createdAt || "",
  };
}

function supplyPayload(item, suppliers = []) {
  const vendor = suppliers.find((s) => s.id === item.supplierId);
  return {
    item_name: item.itemName,
    unit: item.unit,
    category: JSON.stringify({
      category: item.category || "medical",
      type: item.type || "",
      supplierId: item.supplierId || "",
      supplierName: vendor?.name || "",
      price: Number(item.price) || 0,
      stock: item.stock == null || item.stock === "" ? null : Number(item.stock),
      expiryDate: item.expiryDate || "",
      damaged: item.damaged === true,
      updatedAt: item.updatedAt || dateOnly(new Date().toISOString()),
    }),
  };
}

function withdrawalPayload(row) {
  return {
    product_name: row.productName || "",
    product_id: row.productId || "",
    withdrawal_date: row.date,
    quantity: Number(row.quantity) || 0,
    requester: row.requester || "",
    unit_price: Number(row.unitPrice) || 0,
  };
}

function legacyWithdrawalPayload(row) {
  return {
    doctor_name: DOCTOR_BY_CLINIC[row.clinicId] || row.clinicId,
    withdrawal_date: row.date,
    notes: JSON.stringify({
      clinicId: row.clinicId,
      productId: row.productId || "",
      productName: row.productName || "",
      quantity: Number(row.quantity) || 0,
      requester: row.requester || "",
      unitPrice: Number(row.unitPrice) || 0,
    }),
  };
}

function errorText(error) {
  if (!error) return "save failed";
  return error.message || String(error);
}

function missingTable(error) {
  const msg = error?.message || "";
  const code = error?.code || "";
  if (code === "PGRST204" || /could not find the '.*' column/i.test(msg)) return false;
  return code === "PGRST205" || code === "42P01" || /schema cache|does not exist|could not find the table/i.test(msg);
}

let dentalExpiryReady = null;
let dentalMinStockReady = null;
let dentalActualReady = null;
let dentalPackReady = null;
let emergencyActualReady = null;

export async function ensureDentalExpiryColumns() {
  if (dentalExpiryReady != null) return dentalExpiryReady;
  const { error } = await supabase.from("dental_warehouse").select("expiry_date,damaged").limit(1);
  if (!error) {
    dentalExpiryReady = true;
    return true;
  }
  if (missingTable(error) || /column|schema cache/i.test(error.message || "")) dentalExpiryReady = false;
  return dentalExpiryReady === true;
}

export async function ensureDentalMinStockColumn() {
  if (dentalMinStockReady != null) return dentalMinStockReady;
  const { error } = await supabase.from("dental_warehouse").select("min_stock").limit(1);
  dentalMinStockReady = !error;
  return dentalMinStockReady === true;
}

export async function ensureDentalPackColumn() {
  if (dentalPackReady != null) return dentalPackReady;
  const { error } = await supabase.from("dental_warehouse").select("pieces_per_box").limit(1);
  dentalPackReady = !error;
  return dentalPackReady === true;
}

function storedActualPrice(item) {
  if (item.actualPrice == null || item.actualPrice === "") return Number(item.price) || 0;
  const value = Number(item.actualPrice);
  return Number.isFinite(value) && value >= 0 ? value : Number(item.price) || 0;
}

export async function ensureDentalActualPriceColumn() {
  if (dentalActualReady != null) return dentalActualReady;
  const { error } = await supabase.from("dental_warehouse").select("actual_price").limit(1);
  dentalActualReady = !error;
  return dentalActualReady === true;
}

let dentalWarehouseKindReady = null;

export async function ensureDentalWarehouseKindColumn() {
  if (dentalWarehouseKindReady != null) return dentalWarehouseKindReady;
  const { error } = await supabase.from("dental_warehouse").select("warehouse").limit(1);
  dentalWarehouseKindReady = !error;
  return dentalWarehouseKindReady === true;
}

export async function ensureEmergencyActualPriceColumn() {
  if (emergencyActualReady != null) return emergencyActualReady;
  const { error } = await supabase.from("emergency_supplies").select("actual_price").limit(1);
  emergencyActualReady = !error;
  return emergencyActualReady === true;
}

function dentalPayload(item, suppliers = []) {
  const vendor = suppliers.find((s) => s.id === item.supplierId);
  const payload = {
    item_name: item.itemName || "",
    unit: item.unit || "",
    item_type: item.type || "",
    supplier_id: String(item.supplierId || ""),
    supplier_name: vendor?.name || item.supplierName || "",
    price: Number(item.price) || 0,
    stock: item.stock == null || item.stock === "" ? null : Number(item.stock),
    updated_at: new Date().toISOString(),
  };
  if (dentalExpiryReady) {
    payload.expiry_date = item.expiryDate || null;
    payload.damaged = item.damaged === true;
  }
  if (dentalMinStockReady) {
    const minStock = Math.floor(Number(item.minStock));
    payload.min_stock = Number.isFinite(minStock) && minStock >= 0 ? minStock : 2;
  }
  if (dentalActualReady) payload.actual_price = storedActualPrice(item);
  if (dentalPackReady) {
    const piecesPerBox = Math.floor(Number(item.piecesPerBox));
    payload.pieces_per_box = Number.isFinite(piecesPerBox) && piecesPerBox > 0 ? piecesPerBox : 1;
  }
  if (dentalWarehouseKindReady && item?.category !== "emergency") {
    payload.warehouse = item.warehouse === "general" || item.warehouse === "medical" ? item.warehouse : "dental";
  }
  return payload;
}

function emergencyPayload(item, suppliers = []) {
  const vendor = suppliers.find((s) => s.id === item.supplierId);
  const payload = dentalPayload(item, suppliers);
  delete payload.stock;
  delete payload.min_stock;
  delete payload.actual_price;
  delete payload.warehouse;
  delete payload.pieces_per_box;
  if (emergencyActualReady) payload.actual_price = storedActualPrice(item);
  payload.supplier_name = vendor?.name || item.supplierName || "";
  return payload;
}

export function mapDentalRow(row) {
  return {
    id: row.id,
    sourceId: row.source_id || "",
    category: "dental",
    itemName: row.item_name || "",
    unit: row.unit || "",
    type: row.item_type || "",
    supplierId: row.supplier_id || "",
    supplierName: row.supplier_name || "",
    price: Number(row.price) || 0,
    actualPrice: "actual_price" in row && row.actual_price != null && row.actual_price !== "" ? Number(row.actual_price) : undefined,
    stock: row.stock == null || row.stock === "" ? null : Number(row.stock),
    minStock: "min_stock" in row ? Number(row.min_stock) || 0 : undefined,
    piecesPerBox: "pieces_per_box" in row ? Number(row.pieces_per_box) || 1 : undefined,
    expiryDate: "expiry_date" in row ? (row.expiry_date ? dateOnly(row.expiry_date) : "") : undefined,
    damaged: "damaged" in row ? row.damaged === true : undefined,
    warehouse: "warehouse" in row && row.warehouse ? row.warehouse : "dental",
    updatedAt: dateOnly(row.updated_at || row.created_at),
  };
}

export function mapEmergencyRow(row) {
  return {
    ...mapDentalRow(row),
    category: "emergency",
    stock: null,
  };
}

export function mapWithdrawalLogRow(row) {
  return {
    id: row.id,
    sourceId: row.source_id || "",
    clinicId: row.clinic_id || "",
    productId: row.product_id || "",
    productName: row.product_name || "",
    date: dateOnly(row.withdrawal_date),
    quantity: Number(row.quantity) || 0,
    requester: row.requester || "",
    unitPrice: Number(row.unit_price) || 0,
    affectsStock: row.affects_stock === true,
  };
}

async function fetchOptional(table, mapFn, order) {
  let query = supabase.from(table).select("*");
  if (order) query = query.order(order.column, { ascending: order.ascending });
  const { data, error } = await query;
  if (error && missingTable(error)) return { rows: [], missing: true, error: null };
  if (error) return { rows: [], missing: false, error: error.message };
  return { rows: (data || []).map(mapFn), missing: false, error: null };
}

async function findInventoryRow(table, id) {
  const key = String(id || "");
  if (!key) return { row: null, missing: false, error: null };
  if (isUuid(key)) {
    const byId = await supabase.from(table).select("*").eq("id", key).maybeSingle();
    if (byId.error && missingTable(byId.error)) return { row: null, missing: true, error: null };
    if (byId.error) return { row: null, missing: false, error: byId.error.message };
    if (byId.data) return { row: byId.data, missing: false, error: null };
  }
  const bySource = await supabase.from(table).select("*").eq("source_id", key).maybeSingle();
  if (bySource.error && missingTable(bySource.error)) return { row: null, missing: true, error: null };
  if (bySource.error) return { row: null, missing: false, error: bySource.error.message };
  return { row: bySource.data || null, missing: false, error: null };
}

async function saveInventoryItem(table, item, suppliers, mapFn, payloadFn) {
  const found = await findInventoryRow(table, item.id);
  if (found.missing) return { row: null, error: null, missing: true };
  if (found.error) return { row: null, error: found.error, missing: false };
  const payload = payloadFn(item, suppliers);
  if (found.row) {
    const { data, error } = await supabase.from(table).update(payload).eq("id", found.row.id).select().single();
    if (error) return { row: null, error: errorText(error), missing: false };
    return { row: mapFn(data), error: null, missing: false };
  }
  const { data, error } = await supabase
    .from(table)
    .insert({ ...payload, source_id: item.id ? String(item.id) : null })
    .select()
    .single();
  if (error && missingTable(error)) return { row: null, error: null, missing: true };
  if (error || !data) return { row: null, error: errorText(error), missing: false };
  return { row: mapFn(data), error: null, missing: false };
}

async function insertWithFallback(table, payloads) {
  let lastError = null;
  for (const payload of payloads) {
    const { data, error } = await supabase.from(table).insert(payload).select().single();
    if (!error && data) return { data, error: null };
    lastError = error;
    const msg = error?.message || "";
    if (/row-level security|permission denied|42501/i.test(msg)) break;
  }
  return { data: null, error: lastError };
}

function reportPayload(report) {
  return {
    title: report.title,
    report_type: report.reportType || report.kind,
    summary: JSON.stringify({
      kind: report.reportType || report.kind,
      clinicId: report.clinicId || "",
      total: Number(report.total) || 0,
      items: report.items || [],
      createdAt: dateOnly(new Date().toISOString()),
    }),
  };
}

export async function fetchSupplies() {
  const { data, error } = await supabase.from("supplies").select("*").order("created_at", { ascending: false });
  if (error) return { rows: [], error: error.message };
  return { rows: (data || []).map(mapSupplyRow), error: null };
}

export async function insertSupply(item, suppliers) {
  let minStockSkipped = false;
  let actualPriceSkipped = false;
  let packSkipped = false;
  if (item?.category !== "emergency") {
    await ensureDentalExpiryColumns();
    await ensureDentalWarehouseKindColumn();
    minStockSkipped = !(await ensureDentalMinStockColumn());
    actualPriceSkipped = !(await ensureDentalActualPriceColumn());
    packSkipped = !(await ensureDentalPackColumn());
  } else {
    actualPriceSkipped = !(await ensureEmergencyActualPriceColumn());
  }
  const table = item?.category === "emergency" ? "emergency_supplies" : "dental_warehouse";
  const mapFn = item?.category === "emergency" ? mapEmergencyRow : mapDentalRow;
  const payloadFn = item?.category === "emergency" ? emergencyPayload : dentalPayload;
  const saved = await saveInventoryItem(table, item, suppliers, mapFn, payloadFn);
  if (!saved.missing) return { row: saved.row, error: saved.error, minStockSkipped, actualPriceSkipped, packSkipped };
  const base = supplyPayload(item, suppliers);
  const { data, error } = await insertWithFallback("supplies", [base]);
  if (!data) return { row: null, error: errorText(error), minStockSkipped: true, actualPriceSkipped: true };
  return { row: mapSupplyRow(data), error: null, minStockSkipped: true, actualPriceSkipped: true };
}

export async function updateSupply(item, suppliers) {
  let minStockSkipped = false;
  let actualPriceSkipped = false;
  let packSkipped = false;
  if (item?.category !== "emergency") {
    await ensureDentalExpiryColumns();
    await ensureDentalWarehouseKindColumn();
    minStockSkipped = !(await ensureDentalMinStockColumn());
    actualPriceSkipped = !(await ensureDentalActualPriceColumn());
    packSkipped = !(await ensureDentalPackColumn());
  } else {
    actualPriceSkipped = !(await ensureEmergencyActualPriceColumn());
  }
  const table = item?.category === "emergency" ? "emergency_supplies" : "dental_warehouse";
  const mapFn = item?.category === "emergency" ? mapEmergencyRow : mapDentalRow;
  const payloadFn = item?.category === "emergency" ? emergencyPayload : dentalPayload;
  const saved = await saveInventoryItem(table, item, suppliers, mapFn, payloadFn);
  if (!saved.missing) return { row: saved.row, error: saved.error, minStockSkipped, actualPriceSkipped, packSkipped };
  if (!isUuid(item.id)) return { row: { ...item }, error: null, minStockSkipped: true, actualPriceSkipped: true };
  const { data, error } = await supabase.from("supplies").update(supplyPayload(item, suppliers)).eq("id", item.id).select().single();
  if (error) return { row: null, error: error.message, minStockSkipped: true, actualPriceSkipped: true };
  return { row: mapSupplyRow(data), error: null, minStockSkipped: true, actualPriceSkipped: true };
}

async function deleteFromTable(table, id) {
  const key = String(id || "");
  if (!key) return { deleted: false, missing: false, error: null };
  let removed = false;
  if (isUuid(key)) {
    const byId = await supabase.from(table).delete().eq("id", key).select("id");
    if (byId.error && missingTable(byId.error)) return { deleted: false, missing: true, error: null };
    if (byId.error && !ignorableWriteError(byId.error.message)) return { deleted: false, missing: false, error: byId.error.message };
    if (byId.data?.length) removed = true;
  }
  const bySource = await supabase.from(table).delete().eq("source_id", key).select("id");
  if (bySource.error && missingTable(bySource.error)) return { deleted: removed, missing: !removed, error: null };
  if (bySource.error && !ignorableWriteError(bySource.error.message)) return { deleted: removed, missing: false, error: bySource.error.message };
  if (bySource.data?.length) removed = true;
  return { deleted: removed, missing: false, error: null };
}

export async function deleteSupply(id) {
  const dental = await deleteFromTable("dental_warehouse", id);
  if (dental.error) return { error: dental.error };
  const emergency = await deleteFromTable("emergency_supplies", id);
  if (emergency.error) return { error: emergency.error };
  if (!isUuid(id)) return { error: null };
  const { error } = await supabase.from("supplies").delete().eq("id", id);
  if (!error || ignorableWriteError(error.message)) return { error: null };
  return { error: error.message };
}

export async function fetchDentalWarehouse() {
  return fetchOptional("dental_warehouse", mapDentalRow, { column: "item_name", ascending: true });
}

export async function fetchEmergencySupplies() {
  return fetchOptional("emergency_supplies", mapEmergencyRow, { column: "item_name", ascending: true });
}

export async function fetchClinicNames() {
  const { data, error } = await supabase.from("clinic_names").select("*");
  if (error && missingTable(error)) return { names: {}, missing: true, error: null };
  if (error) return { names: {}, missing: false, error: error.message };
  const names = {};
  for (const row of data || []) {
    if (row.id && row.name) names[row.id] = row.name;
  }
  return { names, missing: false, error: null };
}

export async function upsertClinicNames(names) {
  const rows = Object.entries(names || {})
    .filter(([, name]) => String(name || "").trim())
    .map(([id, name]) => ({ id, name: String(name).trim(), updated_at: new Date().toISOString() }));
  if (!rows.length) return { error: null, missing: false };
  const { error } = await supabase.from("clinic_names").upsert(rows);
  if (error && missingTable(error)) return { error: null, missing: true };
  if (error) return { error: error.message, missing: false };
  return { error: null, missing: false };
}

export async function fetchWithdrawalLog() {
  return fetchOptional("withdrawal_log", mapWithdrawalLogRow, { column: "withdrawal_date", ascending: false });
}

export function mapDisposalRow(row) {
  return {
    id: row.id,
    productId: row.product_id || "",
    productName: row.product_name || "",
    unit: row.unit || "",
    type: row.item_type || "",
    supplierName: row.supplier_name || "",
    quantity: Number(row.quantity) || 0,
    unitPrice: Number(row.unit_price) || 0,
    reason: row.reason || "damaged",
    expiryDate: row.expiry_date ? dateOnly(row.expiry_date) : "",
    disposedAt: dateOnly(row.disposed_at || row.created_at),
  };
}

export async function fetchDisposals() {
  return fetchOptional("disposal_log", mapDisposalRow, { column: "disposed_at", ascending: false });
}

export async function insertDisposal(row) {
  const payload = {
    product_id: String(row.productId || ""),
    product_name: row.productName || "",
    unit: row.unit || "",
    item_type: row.type || "",
    supplier_name: row.supplierName || "",
    quantity: Number(row.quantity) || 0,
    unit_price: Number(row.unitPrice) || 0,
    reason: row.reason || "damaged",
    expiry_date: row.expiryDate || null,
    disposed_at: row.disposedAt || dateOnly(new Date().toISOString()),
  };
  const { data, error } = await supabase.from("disposal_log").insert(payload).select().single();
  if (error && missingTable(error)) {
    return { row: { ...row, id: row.id || crypto.randomUUID() }, error: null, missing: true };
  }
  if (error || !data) return { row: null, error: errorText(error), missing: false };
  return { row: mapDisposalRow(data), error: null, missing: false };
}

export async function fetchDentalStock(productId) {
  const found = await findInventoryRow("dental_warehouse", productId);
  if (found.missing) return { found: false, missing: true, stock: null };
  if (!found.row) return { found: false, missing: false, stock: null };
  return {
    found: true,
    missing: false,
    stock: found.row.stock == null || found.row.stock === "" ? null : Number(found.row.stock),
  };
}

export async function insertWithdrawalLog(row) {
  const payload = {
    clinic_id: row.clinicId || "",
    product_id: String(row.productId || ""),
    product_name: row.productName || "",
    withdrawal_date: row.date,
    quantity: Number(row.quantity) || 0,
    requester: row.requester || "",
    unit_price: Number(row.unitPrice) || 0,
    affects_stock: row.affectsStock === true,
    source_id: row.sourceId ? String(row.sourceId) : null,
  };
  const { data, error } = await supabase.from("withdrawal_log").insert(payload).select().single();
  if (error && missingTable(error)) return { row: null, error: null, missing: true, stock: null };
  if (error || !data) return { row: null, error: errorText(error), missing: false, stock: null };
  const stock = payload.affects_stock ? await fetchDentalStock(payload.product_id) : null;
  return {
    row: mapWithdrawalLogRow(data),
    error: null,
    missing: false,
    stock: stock?.found ? stock.stock : null,
  };
}

export async function fetchWithdrawals() {
  const rows = [];
  for (const [clinicId, table] of Object.entries(WITHDRAWAL_TABLES)) {
    const { data, error } = await supabase.from(table).select("*").order("withdrawal_date", { ascending: false });
    if (error) continue;
    rows.push(...(data || []).map((row) => mapWithdrawalRow(row, clinicId)));
  }
  if (!rows.length) {
    const { data, error } = await supabase.from("doctor_withdrawals").select("*").order("withdrawal_date", { ascending: false });
    if (error) return { rows: [], error: error.message };
    return { rows: (data || []).map((row) => mapWithdrawalRow(row)), error: null };
  }
  return { rows, error: null };
}

export async function insertWithdrawal(row) {
  const table = WITHDRAWAL_TABLES[row.clinicId] || WITHDRAWAL_TABLES.ahmed;
  const primary = await insertWithFallback(table, [withdrawalPayload(row)]);
  if (primary.data) return { row: mapWithdrawalRow(primary.data, row.clinicId), error: null };
  const legacy = await insertWithFallback("doctor_withdrawals", [legacyWithdrawalPayload(row)]);
  if (legacy.data) return { row: mapWithdrawalRow(legacy.data, row.clinicId), error: null };
  return { row: null, error: errorText(legacy.error || primary.error) };
}

export async function deleteWithdrawal(id, clinicId) {
  if (!id) return { error: null };
  const fromLog = await deleteFromTable("withdrawal_log", id);
  if (fromLog.error) return { error: fromLog.error, fromLog: false };
  if (fromLog.deleted) return { error: null, fromLog: true };
  const preferred = WITHDRAWAL_TABLES[clinicId];
  const tables = preferred
    ? [preferred, ...Object.values(WITHDRAWAL_TABLES).filter((name) => name !== preferred), "doctor_withdrawals"]
    : [...Object.values(WITHDRAWAL_TABLES), "doctor_withdrawals"];
  let deleted = false;
  let lastError = null;
  for (const table of tables) {
    const { data, error } = await supabase.from(table).delete().eq("id", id).select("id");
    if (error) {
      lastError = error;
      continue;
    }
    if (data && data.length) deleted = true;
  }
  if (deleted) return { error: null };
  if (lastError && !ignorableWriteError(lastError.message)) return { error: lastError.message };
  return { error: null };
}

export async function fetchReports() {
  const { data, error } = await supabase.from("reports").select("*").order("created_at", { ascending: false });
  if (error) return { rows: [], error: error.message };
  return { rows: (data || []).map(mapReportRow), error: null };
}

export async function insertReport(report) {
  const { data, error } = await insertWithFallback("reports", [reportPayload(report)]);
  if (!data) return { row: null, error: errorText(error) };
  return { row: mapReportRow(data), error: null };
}

export function mapArchiveWithdrawalRow(row) {
  return {
    id: row.id,
    clinicId: row.clinic_id || "",
    productId: row.product_id || "",
    productName: row.product_name || "",
    date: dateOnly(row.withdrawal_date),
    quantity: Number(row.quantity) || 0,
    requester: row.requester || "",
    unitPrice: Number(row.unit_price) || 0,
    sourceId: row.source_id || "",
  };
}

export function mapArchivePriceRow(row) {
  return {
    id: row.id,
    itemId: row.item_id || "",
    itemName: row.item_name || "",
    type: row.item_type || "",
    unit: row.unit || "",
    supplierId: row.supplier_id || "",
    supplierName: row.supplier_name || "",
    price: Number(row.price) || 0,
    date: dateOnly(row.recorded_date),
  };
}

export async function fetchArchiveWithdrawals() {
  const { data, error } = await supabase.from("archive_withdrawals").select("*").order("withdrawal_date", { ascending: false });
  if (error) return { rows: [], error: error.message };
  return { rows: (data || []).map(mapArchiveWithdrawalRow), error: null };
}

export async function deleteArchiveWithdrawal(id) {
  const key = String(id || "");
  if (!key) return { error: null };
  if (isUuid(key)) {
    const byId = await supabase.from("archive_withdrawals").delete().eq("id", key).select("id");
    if (byId.error && !missingTable(byId.error) && !ignorableWriteError(byId.error.message)) return { error: byId.error.message };
  }
  const bySource = await supabase.from("archive_withdrawals").delete().eq("source_id", key).select("id");
  if (bySource.error && !missingTable(bySource.error) && !ignorableWriteError(bySource.error.message)) return { error: bySource.error.message };
  return { error: null };
}

export async function insertArchiveWithdrawal(row) {
  const payload = {
    clinic_id: row.clinicId || "",
    product_name: row.productName || "",
    product_id: row.productId || "",
    withdrawal_date: row.date,
    quantity: Number(row.quantity) || 0,
    requester: row.requester || "",
    unit_price: Number(row.unitPrice) || 0,
    source_id: String(row.sourceId || row.id || ""),
  };
  const { data, error } = await insertWithFallback("archive_withdrawals", [payload]);
  if (!data) return { row: null, error: errorText(error) };
  return { row: mapArchiveWithdrawalRow(data), error: null };
}

export async function fetchArchivePrices() {
  const { data, error } = await supabase.from("archive_prices").select("*").order("recorded_date", { ascending: false });
  if (error) return { rows: [], error: error.message };
  return { rows: (data || []).map(mapArchivePriceRow), error: null };
}

export async function deleteArchivePrice(id) {
  const key = String(id || "");
  if (!key || !isUuid(key)) return { error: null };
  const { error } = await supabase.from("archive_prices").delete().eq("id", key);
  if (error && !missingTable(error) && !ignorableWriteError(error.message)) return { error: error.message };
  return { error: null };
}

export async function insertArchivePrice(row) {
  const payload = {
    item_id: String(row.itemId || ""),
    item_name: row.itemName || "",
    item_type: row.type || "",
    unit: row.unit || "",
    supplier_id: String(row.supplierId || ""),
    supplier_name: row.supplierName || "",
    price: Number(row.price) || 0,
    recorded_date: row.date,
  };
  const { data, error } = await insertWithFallback("archive_prices", [payload]);
  if (!data) return { row: null, error: errorText(error) };
  return { row: mapArchivePriceRow(data), error: null };
}

export async function fetchVendors() {
  for (const table of ["vendors", "suppliers"]) {
    const { data, error } = await supabase.from(table).select("*");
    if (!error) return { rows: (data || []).map(mapVendorRow), table, error: null };
  }
  return { rows: [], table: "vendors", error: null };
}

export async function insertVendor(vendor) {
  const { data, error } = await insertWithFallback("vendors", [vendorPayload(vendor)]);
  if (!data) return { row: null, error: errorText(error) };
  return { row: mapVendorRow(data), error: null };
}

export async function updateVendor(vendor) {
  if (!isUuid(vendor.id)) return { row: vendor, error: null };
  const { data, error } = await supabase.from("vendors").update(vendorPayload(vendor)).eq("id", vendor.id).select().single();
  if (error) return { row: vendor, error: null };
  return { row: mapVendorRow(data), error: null };
}

export async function deleteVendor(id) {
  if (!isUuid(id)) return { error: null };
  const { error } = await supabase.from("vendors").delete().eq("id", id).select("id");
  if (error && !ignorableWriteError(error.message)) return { error: error.message };
  return { error: null };
}

export async function fetchHospitalData() {
  const connection = await testSupabaseConnection();
  if (!connection.ok) {
    return { connection, tables: [], datasets: [] };
  }
  const tables = ["supplies", "reports", ...Object.values(WITHDRAWAL_TABLES)];
  const datasets = [];
  for (const table of tables) {
    const { data, error } = await supabase.from(table).select("*").limit(50);
    datasets.push({ table, rows: data || [], error: error ? error.message : null });
  }
  return { connection, tables, datasets };
}

export function mapSupplyRequest(row) {
  return {
    id: row.id,
    kind: row.kind || "internal",
    clinicId: row.clinic_id || "",
    productId: row.product_id || "",
    productName: row.product_name || "",
    quantity: Number(row.quantity) || 0,
    expiryDate: row.expiry_date ? dateOnly(row.expiry_date) : "",
    note: row.note || "",
    status: row.status || "pending",
    createdBy: row.created_by || "",
    createdAt: row.created_at || "",
    reviewedBy: row.reviewed_by || "",
    reviewedAt: row.reviewed_at || "",
    applied: row.applied === true,
    saved: row.saved === true,
  };
}

export function mapClinicStock(row) {
  return {
    id: row.id,
    clinicId: row.clinic_id || "",
    productId: row.product_id || "",
    productName: row.product_name || "",
    unit: row.unit || "",
    quantity: Number(row.quantity) || 0,
    expiryDate: row.expiry_date ? dateOnly(row.expiry_date) : "",
    minStock: "min_stock" in row ? Number(row.min_stock) || 0 : undefined,
    piecesPerBox: "pieces_per_box" in row ? Number(row.pieces_per_box) || 1 : undefined,
    openBoxes: "open_boxes" in row ? Number(row.open_boxes) || 0 : undefined,
    section: "section" in row && row.section ? row.section : undefined,
  };
}

function supplyRequestPayload(row) {
  return {
    kind: row.kind,
    clinic_id: row.clinicId || "",
    product_id: String(row.productId || ""),
    product_name: row.productName || "",
    quantity: Number(row.quantity) || 0,
    expiry_date: row.expiryDate || null,
    note: row.note || "",
    status: row.status || "pending",
    created_by: row.createdBy || "",
    reviewed_by: row.reviewedBy || "",
    reviewed_at: row.reviewedAt || null,
    applied: row.applied === true,
    saved: row.saved === true,
  };
}

function clinicStockPayload(row) {
  const payload = {
    clinic_id: row.clinicId || "",
    product_id: String(row.productId || ""),
    product_name: row.productName || "",
    unit: row.unit || "",
    quantity: Number(row.quantity) || 0,
    expiry_date: row.expiryDate || null,
    updated_at: new Date().toISOString(),
  };
  if (clinicMinStockReady && row.minStock != null && row.minStock !== "") {
    const minStock = Math.floor(Number(row.minStock));
    payload.min_stock = Number.isFinite(minStock) && minStock >= 0 ? minStock : 0;
  }
  if (clinicPackReady) {
    const piecesPerBox = Math.floor(Number(row.piecesPerBox));
    payload.pieces_per_box = Number.isFinite(piecesPerBox) && piecesPerBox > 0 ? piecesPerBox : 1;
  }
  if (clinicOpenReady) payload.open_boxes = countClinicOpen(row.openBoxes);
  if (clinicSectionReady && row.section) payload.section = EXTERNAL_SECTION_IDS.has(row.section) ? row.section : "general";
  return payload;
}

async function saveUuidRow(table, row, payload, mapFn) {
  const withId = isUuid(row.id) ? { id: row.id, ...payload } : payload;
  const query = isUuid(row.id)
    ? supabase.from(table).upsert(withId).select().single()
    : supabase.from(table).insert(payload).select().single();
  const { data, error } = await query;
  if (error && missingTable(error)) return { row, missing: true, error: null };
  if (error || !data) return { row: null, missing: false, error: error ? error.message : "save failed" };
  return { row: mapFn(data), missing: false, error: null };
}

export async function fetchSupplyRequests() {
  return fetchOptional("supply_requests", mapSupplyRequest, { column: "created_at", ascending: false });
}

export async function saveSupplyRequest(row) {
  return saveUuidRow("supply_requests", row, supplyRequestPayload(row), mapSupplyRequest);
}

export async function fetchClinicInventory() {
  return fetchOptional("clinic_inventory", mapClinicStock, { column: "product_name", ascending: true });
}

let clinicMinStockReady = null;
let clinicPackReady = null;
let clinicOpenReady = null;
let clinicSectionReady = null;

function countClinicOpen(value) {
  const count = Math.floor(Number(value));
  return Number.isFinite(count) && count > 0 ? count : 0;
}

export async function ensureClinicMinStockColumn() {
  if (clinicMinStockReady != null) return clinicMinStockReady;
  const { error } = await supabase.from("clinic_inventory").select("min_stock").limit(1);
  clinicMinStockReady = !error;
  return clinicMinStockReady === true;
}

export async function ensureClinicPackColumn() {
  if (clinicPackReady != null) return clinicPackReady;
  const { error } = await supabase.from("clinic_inventory").select("pieces_per_box").limit(1);
  clinicPackReady = !error;
  return clinicPackReady === true;
}

export async function ensureClinicOpenColumn() {
  if (clinicOpenReady != null) return clinicOpenReady;
  const { error } = await supabase.from("clinic_inventory").select("open_boxes").limit(1);
  clinicOpenReady = !error;
  return clinicOpenReady === true;
}

export async function ensureClinicSectionColumn() {
  if (clinicSectionReady != null) return clinicSectionReady;
  const { error } = await supabase.from("clinic_inventory").select("section").limit(1);
  clinicSectionReady = !error;
  return clinicSectionReady === true;
}

export async function saveClinicStock(row) {
  const ready = await ensureClinicMinStockColumn();
  const packReady = await ensureClinicPackColumn();
  const openReady = await ensureClinicOpenColumn();
  const sectionReady = await ensureClinicSectionColumn();
  const saved = await saveUuidRow("clinic_inventory", row, clinicStockPayload(row), mapClinicStock);
  return { ...saved, minStockSkipped: !ready, packSkipped: !packReady, openSkipped: !openReady, sectionSkipped: !sectionReady };
}

export async function deleteClinicStock(id) {
  if (!isUuid(id)) return { error: null, missing: false };
  const { error } = await supabase.from("clinic_inventory").delete().eq("id", id);
  if (error && missingTable(error)) return { error: null, missing: true };
  if (error) return { error: error.message, missing: false };
  return { error: null, missing: false };
}

export function mapExternalSupply(row) {
  return {
    id: row.id,
    itemName: row.item_name || "",
    unit: row.unit || "",
    type: row.item_type || "",
    supplierId: row.supplier_id || "",
    supplierName: row.supplier_name || "",
    price: Number(row.price) || 0,
    actualPrice: "actual_price" in row && row.actual_price != null && row.actual_price !== "" ? Number(row.actual_price) : undefined,
    stock: Number(row.stock) || 0,
    expiryDate: row.expiry_date ? String(row.expiry_date).slice(0, 10) : "",
    section: "section" in row ? row.section || "general" : undefined,
  };
}

const EXTERNAL_SECTION_IDS = new Set(["endo", "filling", "ortho", "pedo", "surgery", "prostho", "general"]);

function externalSupplyPayload(row) {
  return {
    item_name: row.itemName || "",
    unit: row.unit || "",
    item_type: row.type || "",
    supplier_id: String(row.supplierId || ""),
    supplier_name: row.supplierName || "",
    price: Number(row.price) || 0,
    actual_price: storedActualPrice(row),
    stock: Number(row.stock) || 0,
    expiry_date: row.expiryDate || null,
    section: EXTERNAL_SECTION_IDS.has(row.section) ? row.section : "general",
  };
}

export async function fetchExternalSupplies() {
  return fetchOptional("external_supplies", mapExternalSupply, { column: "item_name", ascending: true });
}

let externalActualReady = null;
let externalSectionReady = null;

export async function ensureExternalActualPriceColumn() {
  if (externalActualReady != null) return externalActualReady;
  const { error } = await supabase.from("external_supplies").select("actual_price").limit(1);
  externalActualReady = !error;
  return externalActualReady === true;
}

export async function ensureExternalSectionColumn() {
  if (externalSectionReady != null) return externalSectionReady;
  const { error } = await supabase.from("external_supplies").select("section").limit(1);
  externalSectionReady = !error;
  return externalSectionReady === true;
}

export async function saveExternalSupply(row) {
  const ready = await ensureExternalActualPriceColumn();
  const sectionReady = await ensureExternalSectionColumn();
  const payload = externalSupplyPayload(row);
  if (!ready) delete payload.actual_price;
  if (!sectionReady) delete payload.section;
  let saved = await saveUuidRow("external_supplies", row, payload, mapExternalSupply);
  const missingQtyColumns = saved.error && /stock|expiry_date/.test(saved.error) && /column|schema cache/i.test(saved.error);
  if (!missingQtyColumns) return { ...saved, actualPriceSkipped: !ready, sectionSkipped: !sectionReady };
  const basic = { ...payload };
  delete basic.stock;
  delete basic.expiry_date;
  delete basic.actual_price;
  saved = await saveUuidRow("external_supplies", row, basic, mapExternalSupply);
  if (!saved.error) saved.stockSkipped = true;
  return { ...saved, actualPriceSkipped: true, sectionSkipped: !sectionReady };
}

export async function deleteExternalSupply(id) {
  if (!isUuid(id)) return { error: null, missing: false };
  const { error } = await supabase.from("external_supplies").delete().eq("id", id);
  if (error && missingTable(error)) return { error: null, missing: true };
  if (error) return { error: error.message, missing: false };
  return { error: null, missing: false };
}

export function mapActivity(row) {
  return {
    id: row.id,
    username: row.username || "",
    role: row.role || "",
    staffKind: row.staff_kind || "",
    clinicId: row.clinic_id || "",
    action: row.action || "",
    detail: row.detail || "",
    at: row.happened_at || "",
  };
}

function activityPayload(row) {
  return {
    username: row.username || "",
    role: row.role || "",
    staff_kind: row.staffKind || "",
    clinic_id: row.clinicId || "",
    action: row.action || "",
    detail: row.detail || "",
    happened_at: row.at || new Date().toISOString(),
  };
}

export async function fetchActivityLog() {
  return fetchOptional("activity_log", mapActivity, { column: "happened_at", ascending: false });
}

export async function saveActivity(row) {
  return saveUuidRow("activity_log", row, activityPayload(row), mapActivity);
}

export function mapCleaningItem(row) {
  return {
    id: row.id,
    itemName: row.item_name || "",
    unit: row.unit || "",
    type: row.item_type || "",
    supplierId: row.supplier_id || "",
    supplierName: row.supplier_name || "",
    price: Number(row.price) || 0,
    actualPrice: "actual_price" in row && row.actual_price != null && row.actual_price !== "" ? Number(row.actual_price) : undefined,
    stock: Number(row.stock) || 0,
    minStock: Number(row.min_stock) || 0,
  };
}

function cleaningItemPayload(row) {
  return {
    item_name: row.itemName || "",
    unit: row.unit || "",
    item_type: row.type || "",
    supplier_id: String(row.supplierId || ""),
    supplier_name: row.supplierName || "",
    price: Number(row.price) || 0,
    actual_price: storedActualPrice(row),
    stock: Number(row.stock) || 0,
    min_stock: Number(row.minStock) || 0,
    updated_at: new Date().toISOString(),
  };
}

export function mapCleaningWithdrawal(row) {
  return {
    id: row.id,
    itemId: row.item_id || "",
    itemName: row.item_name || "",
    unit: row.unit || "",
    department: row.department || "",
    quantity: Number(row.quantity) || 0,
    unitPrice: Number(row.unit_price) || 0,
    date: row.withdrawn_at ? String(row.withdrawn_at).slice(0, 10) : "",
  };
}

function cleaningWithdrawalPayload(row) {
  return {
    item_id: row.itemId || null,
    item_name: row.itemName || "",
    unit: row.unit || "",
    department: row.department || "",
    quantity: Number(row.quantity) || 0,
    unit_price: Number(row.unitPrice) || 0,
    withdrawn_at: row.date || null,
  };
}

export async function fetchCleaningInventory() {
  return fetchOptional("cleaning_inventory", mapCleaningItem, { column: "item_name", ascending: true });
}

let cleaningActualReady = null;

async function ensureCleaningActualPriceColumn() {
  if (cleaningActualReady != null) return cleaningActualReady;
  const { error } = await supabase.from("cleaning_inventory").select("actual_price").limit(1);
  cleaningActualReady = !error;
  return cleaningActualReady === true;
}

export async function saveCleaningItem(row) {
  const ready = await ensureCleaningActualPriceColumn();
  const payload = cleaningItemPayload(row);
  if (!ready) delete payload.actual_price;
  const saved = await saveUuidRow("cleaning_inventory", row, payload, mapCleaningItem);
  return { ...saved, actualPriceSkipped: !ready };
}

export async function deleteCleaningItem(id) {
  if (!isUuid(id)) return { error: null, missing: false };
  const { error } = await supabase.from("cleaning_inventory").delete().eq("id", id);
  if (error && missingTable(error)) return { error: null, missing: true };
  if (error) return { error: error.message, missing: false };
  return { error: null, missing: false };
}

export async function fetchCleaningWithdrawals() {
  return fetchOptional("cleaning_withdrawals", mapCleaningWithdrawal, { column: "withdrawn_at", ascending: false });
}

export async function saveCleaningWithdrawal(row) {
  return saveUuidRow("cleaning_withdrawals", row, cleaningWithdrawalPayload(row), mapCleaningWithdrawal);
}

export async function deleteCleaningWithdrawal(id) {
  if (!isUuid(id)) return { error: null, missing: false };
  const { error } = await supabase.from("cleaning_withdrawals").delete().eq("id", id);
  if (error && missingTable(error)) return { error: null, missing: true };
  if (error) return { error: error.message, missing: false };
  return { error: null, missing: false };
}

export async function loginUser(username, password) {
  const { data, error } = await supabase.rpc("login_app_user", {
    p_username: username,
    p_password: password,
  });
  if (error) return { user: null, error: error.message };
  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.username) return { user: null, error: null };
  if (row.is_banned === true) return { user: null, banned: true, error: null };
  return {
    user: {
      username: row.username,
      letter: row.letter || "",
      color: row.color || "",
      role: row.role || "admin",
      clinicId: row.clinic_id || "",
      staffKind: row.staff_kind || "",
    },
    error: null,
  };
}

export async function listLoginAccounts() {
  const { data, error } = await supabase.rpc("list_login_accounts");
  if (error) return { users: null, error: error.message };
  return { users: Array.isArray(data) ? data : [], error: null };
}

export async function listAppUsers(actor, password) {
  const { data, error } = await supabase.rpc("list_app_users", {
    p_actor: actor,
    p_password: password,
  });
  if (error) return { users: [], error: error.message };
  return { users: Array.isArray(data) ? data : [], error: null };
}

export async function manageAppUser(payload) {
  const { data, error } = await supabase.rpc("manage_app_user", payload);
  if (error) return { ok: false, error: error.message };
  return data && typeof data === "object" ? data : { ok: false, error: "empty" };
}

export function mapWarehouseInput(row) {
  return {
    id: row.id,
    warehouse: row.warehouse || "dental",
    productId: row.product_id || "",
    productName: row.product_name || "",
    unit: row.unit || "",
    quantity: Number(row.quantity) || 0,
    date: dateOnly(row.recorded_at || row.created_at),
  };
}

export function mapDispenseRow(row) {
  return {
    id: row.id,
    clinicId: row.clinic_id || "",
    productId: row.product_id || "",
    productName: row.product_name || "",
    quantity: Number(row.quantity) || 0,
    unitPrice: Number(row.unit_price) || 0,
    date: dateOnly(row.dispensed_at || row.created_at),
  };
}

export async function fetchWarehouseInputs() {
  return fetchOptional("warehouse_inputs", mapWarehouseInput, { column: "recorded_at", ascending: false });
}

export async function insertWarehouseInput(row) {
  const payload = {
    warehouse: row.warehouse === "general" || row.warehouse === "medical" ? row.warehouse : "dental",
    product_id: String(row.productId || ""),
    product_name: row.productName || "",
    unit: row.unit || "",
    quantity: Number(row.quantity) || 0,
    recorded_at: row.date || dateOnly(new Date().toISOString()),
  };
  const { data, error } = await supabase.from("warehouse_inputs").insert(payload).select().single();
  if (error && missingTable(error)) return { row: null, error: null, missing: true };
  if (error || !data) return { row: null, error: errorText(error), missing: false };
  return { row: mapWarehouseInput(data), error: null, missing: false };
}

export async function fetchDispenses() {
  return fetchOptional("dispense_log", mapDispenseRow, { column: "dispensed_at", ascending: false });
}

export async function insertDispense(row) {
  const payload = {
    clinic_id: row.clinicId || "",
    product_id: String(row.productId || ""),
    product_name: row.productName || "",
    quantity: Number(row.quantity) || 0,
    unit_price: Number(row.unitPrice) || 0,
    dispensed_at: row.date || dateOnly(new Date().toISOString()),
  };
  const { data, error } = await supabase.from("dispense_log").insert(payload).select().single();
  if (error && missingTable(error)) return { row: null, error: null, missing: true };
  if (error || !data) return { row: null, error: errorText(error), missing: false };
  return { row: mapDispenseRow(data), error: null, missing: false };
}

export async function deleteDispense(id) {
  if (!id) return { error: null };
  const { error } = await supabase.from("dispense_log").delete().eq("id", id);
  if (error && missingTable(error)) return { error: null, missing: true };
  if (error) return { error: error.message };
  return { error: null };
}

export async function loadProcurementData() {
  const connection = await testSupabaseConnection();
  if (!connection.ok) {
    return {
      connection,
      supplies: [],
      withdrawals: [],
      reports: [],
      vendors: [],
      archiveWithdrawals: [],
      archivePrices: [],
      error: connection.message,
    };
  }
  const [supplies, withdrawals, reports, vendors, archiveWithdrawals, archivePrices, dentalWarehouse, emergencySupplies, withdrawalLog, disposalLog, clinicNames, supplyRequests, clinicInventory, externalSupplies, activityLog, cleaningInventory, cleaningWithdrawals, warehouseInputs, dispenses] =
    await Promise.all([
      fetchSupplies(),
      fetchWithdrawals(),
      fetchReports(),
      fetchVendors(),
      fetchArchiveWithdrawals(),
      fetchArchivePrices(),
      fetchDentalWarehouse(),
      fetchEmergencySupplies(),
      fetchWithdrawalLog(),
      fetchDisposals(),
      fetchClinicNames(),
      fetchSupplyRequests(),
      fetchClinicInventory(),
      fetchExternalSupplies(),
      fetchActivityLog(),
      fetchCleaningInventory(),
      fetchCleaningWithdrawals(),
      fetchWarehouseInputs(),
      fetchDispenses(),
    ]);
  const error =
    supplies.error ||
    withdrawals.error ||
    reports.error ||
    vendors.error ||
    archiveWithdrawals.error ||
    archivePrices.error ||
    dentalWarehouse.error ||
    emergencySupplies.error ||
    withdrawalLog.error ||
    disposalLog.error ||
    clinicNames.error;
  return {
    connection,
    supplies: supplies.rows,
    withdrawals: withdrawals.rows,
    reports: reports.rows,
    vendors: vendors.rows,
    archiveWithdrawals: archiveWithdrawals.rows,
    archivePrices: archivePrices.rows,
    dentalWarehouse,
    emergencySupplies,
    withdrawalLog,
    disposalLog,
    clinicNames,
    supplyRequests,
    clinicInventory,
    externalSupplies,
    activityLog,
    cleaningInventory,
    cleaningWithdrawals,
    warehouseInputs,
    dispenses,
    error,
  };
}
