"use client";

import Editor from "@monaco-editor/react";

const SANDBOX_LIGHT_THEME = "sandbox-light";

export default function CodeEditor({ code, setCode, language = "javascript" }) {
    const handleBeforeMount = (monaco) => {
        monaco.editor.defineTheme(SANDBOX_LIGHT_THEME, {
            base: "vs",
            inherit: true,
            rules: [],
            colors: {
                "editor.background": "#FFFFFF",
                "editor.foreground": "#111827",
                "editor.lineHighlightBackground": "#FAF8F5",
                "editor.lineHighlightBorder": "#E2E6EC",
                "editor.selectionBackground": "#FEF3C7",
                "editor.inactiveSelectionBackground": "#F5F7FA",
                "editorCursor.foreground": "#B45309",
                "editorLineNumber.foreground": "#9CA3AF",
                "editorLineNumber.activeForeground": "#92400E",
                "editorGutter.background": "#F5F7FA",
                "editorIndentGuide.background1": "#E2E6EC",
                "editorIndentGuide.activeBackground1": "#D97706",
            },
        });
    };

    return (
        <div className="relative h-full w-full overflow-hidden bg-[#FFFFFF]">
            <Editor
                height="100%"
                width="100%"
                theme={SANDBOX_LIGHT_THEME}
                beforeMount={handleBeforeMount}
                language={language}
                value={code}
                onChange={(value) => setCode(value || "")}
                options={{
                    fontSize: 14,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    padding: { top: 12, bottom: 12 },
                    lineNumbersMinChars: 3,
                    glyphMargin: false,
                    folding: false,
                }}
            />
        </div>
    );
}