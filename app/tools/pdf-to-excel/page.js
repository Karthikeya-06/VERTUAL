"use client";
import ToolShell from "@/components/ui/ToolShell";
import ConverterTool from "@/components/tools/ConverterTool";

export default function Page() {
  return (
    <ToolShell slug="pdf-to-excel">
      <ConverterTool converter="pdf-to-excel" fromLabel="PDF" toLabel="Excel (.xlsx)"
        accept="application/pdf,.pdf"
        note="Detects rows and columns from the PDF's text layout — one worksheet per page. Works best on text-based, tabular PDFs." />
    </ToolShell>
  );
}
