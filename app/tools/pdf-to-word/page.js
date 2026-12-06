"use client";
import ToolShell from "@/components/ui/ToolShell";
import ConverterTool from "@/components/tools/ConverterTool";

export default function Page() {
  return (
    <ToolShell slug="pdf-to-word">
      <ConverterTool converter="pdf-to-word" fromLabel="PDF" toLabel="Word (.docx)"
        accept="application/pdf,.pdf"
        note="Extracts the text into an editable Word document. Scanned (image-only) PDFs have no text to pull out." />
    </ToolShell>
  );
}
