"use client";
import ToolShell from "@/components/ui/ToolShell";
import ConverterTool from "@/components/tools/ConverterTool";

export default function Page() {
  return (
    <ToolShell slug="ppt-to-pdf">
      <ConverterTool converter="ppt-to-pdf" fromLabel="PowerPoint (.pptx)" toLabel="PDF"
        accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
        note="Each slide becomes a 16:9 PDF page with its text and main image. Exact themes and animations are not reproduced." />
    </ToolShell>
  );
}
