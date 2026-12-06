"use client";
import ToolShell from "@/components/ui/ToolShell";
import ConverterTool from "@/components/tools/ConverterTool";

export default function Page() {
  return (
    <ToolShell slug="pdf-to-ppt">
      <ConverterTool converter="pdf-to-ppt" fromLabel="PDF" toLabel="PowerPoint (.pptx)"
        accept="application/pdf,.pdf"
        note="Renders each PDF page as a crisp image placed on its own 16:9 slide — perfect for presenting a document." />
    </ToolShell>
  );
}
