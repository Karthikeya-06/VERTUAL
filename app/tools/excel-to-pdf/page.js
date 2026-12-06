"use client";
import ToolShell from "@/components/ui/ToolShell";
import ConverterTool from "@/components/tools/ConverterTool";

export default function Page() {
  return (
    <ToolShell slug="excel-to-pdf">
      <ConverterTool converter="excel-to-pdf" fromLabel="Excel (.xlsx/.csv)" toLabel="PDF"
        accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        note="Each worksheet becomes a landscape PDF page with a clean table. Formulas are shown as their last saved values." />
    </ToolShell>
  );
}
