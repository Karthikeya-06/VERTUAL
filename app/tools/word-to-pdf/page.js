"use client";
import ToolShell from "@/components/ui/ToolShell";
import ConverterTool from "@/components/tools/ConverterTool";

export default function Page() {
  return (
    <ToolShell slug="word-to-pdf">
      <ConverterTool converter="word-to-pdf" fromLabel="Word (.docx)" toLabel="PDF"
        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        note="Text, headings, lists, tables and inline images are preserved. Very complex layouts may shift slightly." />
    </ToolShell>
  );
}
