import React, { useState } from "react";
import { Package, Warehouse, AlertTriangle, QrCode, Plus, Search, RefreshCw } from "lucide-react";
import { InventoryItem } from "../../types";

interface InventoryModuleProps {
  inventory: InventoryItem[];
}

export const InventoryModule: React.FC<InventoryModuleProps> = ({ inventory: initialInventory }) => {
  const [items, setItems] = useState<InventoryItem[]>(initialInventory);
  const [barcodeScanning, setBarcodeScanning] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm">
        <div>
          <div className="text-xs font-semibold text-[#929AAB]">Global Supply Chain & Inventory</div>
          <div className="text-xl font-bold text-[#393E46]">
            {items.length} Hardware SKUs Across 3 Global Warehouses
          </div>
        </div>

        <button
          onClick={() => {
            setBarcodeScanning(true);
            setTimeout(() => {
              alert("Scanned SKU: NX-HW-SVR1 (Stock verified: 142 units)");
              setBarcodeScanning(false);
            }, 1500);
          }}
          className="px-4 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold flex items-center gap-2"
        >
          <QrCode className="w-4 h-4" />
          <span>{barcodeScanning ? "Scanning Barcode..." : "Scan Barcode SKU"}</span>
        </button>
      </div>

      <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item.id} className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="font-mono font-bold text-[#393E46]">{item.sku}</span>
                <span
                  className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                    item.status === "In Stock"
                      ? "bg-[#16A34A]/10 text-[#16A34A]"
                      : item.status === "Low Stock"
                      ? "bg-[#F59E0B]/10 text-[#F59E0B]"
                      : "bg-[#DC2626]/10 text-[#DC2626]"
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <div className="font-bold text-sm text-[#393E46]">{item.name}</div>
              <div className="text-[11px] text-[#929AAB]">Warehouse: {item.warehouse}</div>
              <div className="flex justify-between border-t border-[#E5E5E5] pt-2 font-semibold text-[#393E46]">
                <span>Qty: {item.stockQty}</span>
                <span>${item.unitPrice.toLocaleString()} / unit</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
