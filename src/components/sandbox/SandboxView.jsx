"use client";

import { useState } from "react";
import JSZip from "jszip";
import { Download, Play, FolderTree, X } from "lucide-react";
import { initialFiles } from "@/lib/constants/initialFiles";
import FileTree from "./FileTree";
import dynamic from "next/dynamic";
const CodeEditor = dynamic(() => import("./Editor"), {
    loading: () => <div className="h-full animate-pulse bg-[#F5F7FA]" />,
    ssr: false,
});
import ConsoleOutput from "./Console";
import TabBar from "./TabBar";
import CreateFileModal from "./CreateFileModal";
import DeleteConfirmModal from "./DeleteConfirmModal";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

function detectInputRequirements(code, lang) {
    if (!code) return { needsInput: false, count: 0 };

    // Strip single-line and block comments so commented-out input calls don't trigger prompts
    const stripped = code
        .replace(/\/\*[\s\S]*?\*\//g, " ")
        .replace(/\/\/.*$/gm, " ")
        .replace(/#.*$/gm, " ");

    if (lang === "python") {
        const matches = stripped.match(/\binput\s*\(/g);
        return { needsInput: Boolean(matches), count: matches?.length || 0 };
    }

    if (lang === "c++" || lang === "c") {
        const cinMatches = stripped.match(/\bcin\s*>>/g) || [];
        const scanfMatches = stripped.match(/\bscanf\s*\(/g) || [];
        const getsMatches = stripped.match(/\b(gets|fgets)\s*\(/g) || [];
        const total = cinMatches.length + scanfMatches.length + getsMatches.length;
        return { needsInput: total > 0, count: total };
    }

    if (lang === "java") {
        const matches = stripped.match(
            /\bnext(Line|Int|Double|Float|Boolean|Byte|Short|Long)?\s*\(/g
        );
        return { needsInput: Boolean(matches), count: matches?.length || 0 };
    }

    if (lang === "javascript" || lang === "typescript") {
        const matches = stripped.match(/\b(prompt|readline|question)\s*\(/g);
        return { needsInput: Boolean(matches), count: matches?.length || 0 };
    }

    return { needsInput: false, count: 0 };
}

export default function SandboxView() {
    const [files, setFiles] = useState(initialFiles);
    const [activeFileId, setActiveFileId] = useState("file-1");
    const [openFileIds, setOpenFileIds] = useState(["file-1", "file-2", "file-3"]);
    const [output, setOutput] = useState("");
    const [error, setError] = useState(null);
    const [isRunning, setIsRunning] = useState(false);

    // Interactive Console Input States
    const [isWaitingForInput, setIsWaitingForInput] = useState(false);
    const [collectedInputs, setCollectedInputs] = useState([]);
    const [expectedInputCount, setExpectedInputCount] = useState(1);

    // Responsive Sidebar State
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Selection State
    const [selectedFileIds, setSelectedFileIds] = useState([]);

    // Modal States
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [fileToDeleteId, setFileToDeleteId] = useState(null);
    const [newFileName, setNewFileName] = useState("");
    const [modalError, setModalError] = useState("");

    const activeFile = files[activeFileId];

    const router = useRouter();
    const session = useSession();
    const user = session?.data?.user;

    const handleToggleSelect = (fileId) => {
        setSelectedFileIds((prev) =>
            prev.includes(fileId)
                ? prev.filter((id) => id !== fileId)
                : [...prev, fileId]
        );
    };

    const handleDownloadSelected = async () => {
        if (!user) {
            router.push("/auth/login");
            return;
        }

        if (selectedFileIds.length === 0) return;

        if (selectedFileIds.length === 1) {
            const file = files[selectedFileIds[0]];
            if (!file) return;

            const blob = new Blob([file.content], {
                type: "text/plain;charset=utf-8",
            });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = file.name;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            return;
        }

        const zip = new JSZip();
        selectedFileIds.forEach((fileId) => {
            const file = files[fileId];
            if (file) {
                zip.file(file.name, file.content);
            }
        });

        const content = await zip.generateAsync({ type: "blob" });
        const url = URL.createObjectURL(content);
        const link = document.createElement("a");
        link.href = url;
        link.download = "selected-files.zip";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const getLanguageFromExtension = (fileName) => {
        const ext = fileName?.split(".").pop()?.toLowerCase();
        switch (ext) {
            case "cpp":
            case "cc":
            case "cxx":
                return { lang: "c++", monacoLang: "cpp" };
            case "c":
                return { lang: "c", monacoLang: "c" };
            case "java":
                return { lang: "java", monacoLang: "java" };
            case "py":
                return { lang: "python", monacoLang: "python" };
            case "js":
                return { lang: "javascript", monacoLang: "javascript" };
            case "ts":
                return { lang: "typescript", monacoLang: "typescript" };
            default:
                return { lang: "javascript", monacoLang: "javascript" };
        }
    };

    const handleSelectFile = (fileId) => {
        setActiveFileId(fileId);
        if (!openFileIds.includes(fileId)) {
            setOpenFileIds((prev) => [...prev, fileId]);
        }
        setIsSidebarOpen(false);
    };

    const handleCloseTab = (fileId) => {
        const newOpenTabs = openFileIds.filter((id) => id !== fileId);
        setOpenFileIds(newOpenTabs);
        if (activeFileId === fileId && newOpenTabs.length > 0) {
            setActiveFileId(newOpenTabs[newOpenTabs.length - 1]);
        }
    };

    const handleCodeChange = (newContent) => {
        if (!activeFileId) return;
        setFiles((prev) => ({
            ...prev,
            [activeFileId]: {
                ...prev[activeFileId],
                content: newContent,
            },
        }));
    };

    const handleOpenCreateModal = () => {
        setNewFileName("");
        setModalError("");
        setIsCreateModalOpen(true);
    };

    const handleConfirmCreateFile = (e) => {
        e.preventDefault();
        const trimmedName = newFileName.trim();

        if (!trimmedName) {
            setModalError("File name cannot be empty!");
            return;
        }

        const isDuplicate = Object.values(files).some(
            (f) => f.name.toLowerCase() === trimmedName.toLowerCase()
        );

        if (isDuplicate) {
            setModalError("A file with this name already exists!");
            return;
        }

        const { monacoLang } = getLanguageFromExtension(trimmedName);
        const newId = `file-${Date.now()}`;
        const newFile = {
            id: newId,
            name: trimmedName,
            isFolder: false,
            content: `// File: ${trimmedName}\n`,
            language: monacoLang,
        };

        setFiles((prev) => ({ ...prev, [newId]: newFile }));
        setOpenFileIds((prev) => [...prev, newId]);
        setActiveFileId(newId);
        setIsCreateModalOpen(false);
        setIsSidebarOpen(false);
    };

    const handleOpenDeleteModal = (fileId) => {
        if (Object.keys(files).length <= 1) {
            alert("At least one file must be kept!");
            return;
        }
        setFileToDeleteId(fileId);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDeleteFile = () => {
        if (!fileToDeleteId) return;

        const updatedFiles = { ...files };
        delete updatedFiles[fileToDeleteId];

        setFiles(updatedFiles);
        setSelectedFileIds((prev) => prev.filter((id) => id !== fileToDeleteId));
        handleCloseTab(fileToDeleteId);
        setIsDeleteModalOpen(false);
        setFileToDeleteId(null);
    };

    const executeWithStdin = async (stdinValue) => {
        if (!activeFile) return;

        setIsRunning(true);
        setIsWaitingForInput(false);
        setOutput("");
        setError(null);

        const { lang } = getLanguageFromExtension(activeFile.name);

        try {
            const response = await fetch("/api/execute", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    language: lang,
                    fileName: activeFile.name,
                    content: activeFile.content,
                    stdin: stdinValue,
                }),
            });

            const data = await response.json();

            if (data.run) {
                if (data.run.stderr) setError(data.run.stderr);
                if (data.run.stdout) setOutput(data.run.stdout);
                else if (!data.run.stderr) {
                    setOutput("Program executed successfully with no output.");
                }
            } else if (data.message || data.error) {
                setError(data.message || data.error);
            } else {
                setError("Execution failed. Please try again.");
            }
        } catch (err) {
            setError("Execution Error: " + err.message);
        } finally {
            setIsRunning(false);
            setCollectedInputs([]);
        }
    };

    const handleRunCode = async () => {
        if (!activeFile || isRunning) return;

        const { lang } = getLanguageFromExtension(activeFile.name);
        const { needsInput, count } = detectInputRequirements(
            activeFile.content,
            lang
        );

        if (needsInput && !isWaitingForInput) {
            setCollectedInputs([]);
            setExpectedInputCount(Math.max(count, 1));
            setIsWaitingForInput(true);
            setOutput("");
            setError(null);
            return;
        }

        await executeWithStdin(collectedInputs.join("\n"));
    };

    const handleSubmitConsoleInput = async (lineValue) => {
        const nextInputs = [...collectedInputs, lineValue];
        setCollectedInputs(nextInputs);

        if (nextInputs.length >= expectedInputCount) {
            await executeWithStdin(nextInputs.join("\n"));
        }
    };

    const handleCancelConsoleInput = () => {
        setIsWaitingForInput(false);
        setCollectedInputs([]);
    };

    const handleClearConsole = () => {
        setOutput("");
        setError(null);
        setCollectedInputs([]);
        setIsWaitingForInput(false);
    };

    return (
        <div className="relative flex h-screen w-full flex-col overflow-hidden bg-[#FFFFFF] text-[#111827]">
            {/* Top Bar */}
            <header className="z-20 flex shrink-0 items-center justify-between gap-2 border-b border-[#E2E6EC] bg-[#F5F7FA] px-3 py-2.5 md:px-6">
                <div className="flex items-center gap-2 md:gap-3">
                    <button
                        type="button"
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="rounded-lg border border-[#E2E6EC] bg-[#FFFFFF] p-1.5 text-[#4B5563] transition-colors hover:bg-[#ECEFF4] hover:text-[#111827] md:hidden"
                        title="Toggle Files"
                    >
                        {isSidebarOpen ? (
                            <X className="h-4 w-4" />
                        ) : (
                            <FolderTree className="h-4 w-4" />
                        )}
                    </button>

                    <h1 className="max-w-[140px] truncate text-xs font-bold text-[#111827] sm:max-w-none md:text-sm">
                        IDE Sandbox
                    </h1>

                    {activeFile && (
                        <span className="rounded-md border border-[#E2E6EC] bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#92400E]">
                            {getLanguageFromExtension(activeFile.name).lang}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={handleDownloadSelected}
                        disabled={selectedFileIds.length === 0}
                        title="Download Selected Files"
                        className="flex items-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#ECEFF4] disabled:cursor-not-allowed disabled:bg-[#F5F7FA] disabled:text-[#9CA3AF]"
                    >
                        <Download className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Download</span>
                        <span className="tabular-nums">
                            ({selectedFileIds.length})
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={handleRunCode}
                        disabled={isRunning}
                        className="flex items-center gap-1.5 rounded-lg bg-[#B45309] px-4 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#92400E] disabled:opacity-50"
                    >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span className="hidden sm:inline">
                            {isRunning ? "Running..." : "Run Code"}
                        </span>
                        <span className="sm:hidden">
                            {isRunning ? "..." : "Run"}
                        </span>
                    </button>
                </div>
            </header>

            {/* Main Workspace Container */}
            <div className="relative flex w-full flex-1 overflow-hidden">
                {/* Mobile Backdrop */}
                {isSidebarOpen && (
                    <div
                        onClick={() => setIsSidebarOpen(false)}
                        className="fixed inset-0 z-30 bg-[#111827]/40 md:hidden"
                    />
                )}

                {/* File Explorer Sidebar */}
                <aside
                    className={`
                        fixed bottom-0 left-0 top-12 z-40 h-[calc(100vh-3rem)] w-64 shrink-0 border-r border-[#E2E6EC] bg-[#F5F7FA]
                        transform transition-transform duration-200 ease-in-out
                        md:static md:bottom-auto md:left-auto md:top-auto md:z-auto md:h-full md:w-64
                        ${isSidebarOpen
                            ? "translate-x-0"
                            : "-translate-x-full md:translate-x-0"
                        }
                    `}
                >
                    <FileTree
                        files={files}
                        activeFileId={activeFileId}
                        selectedFileIds={selectedFileIds}
                        onSelectFile={handleSelectFile}
                        onToggleSelect={handleToggleSelect}
                        onCreateFile={handleOpenCreateModal}
                        onDeleteFile={handleOpenDeleteModal}
                    />
                </aside>

                {/* Main Editor View */}
                <main className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#FFFFFF]">
                    <TabBar
                        files={files}
                        openFileIds={openFileIds}
                        activeFileId={activeFileId}
                        onSelectFile={handleSelectFile}
                        onCloseTab={handleCloseTab}
                    />

                    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                        {/* Editor Workspace */}
                        <div className="relative min-h-0 flex-1 overflow-hidden">
                            {activeFile ? (
                                <CodeEditor
                                    code={activeFile.content}
                                    setCode={handleCodeChange}
                                    language={
                                        getLanguageFromExtension(activeFile.name)
                                            .monacoLang
                                    }
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center bg-[#FFFFFF] text-xs text-[#6B7280]">
                                    No file selected
                                </div>
                            )}
                        </div>

                        {/* Console Panel */}
                        <div className="h-44 shrink-0 overflow-hidden border-t border-[#E2E6EC] bg-[#F5F7FA] md:h-52">
                            <ConsoleOutput
                                output={output}
                                isRunning={isRunning}
                                error={error}
                                isWaitingForInput={isWaitingForInput}
                                inputPromptText={`Take Input (press Enter):`}
                                onSubmitInput={handleSubmitConsoleInput}
                                onCancelInput={handleCancelConsoleInput}
                                onClearConsole={handleClearConsole}
                            />
                        </div>
                    </div>
                </main>
            </div>

            {/* Modals */}
            <CreateFileModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                fileName={newFileName}
                setFileName={(name) => {
                    setNewFileName(name);
                    setModalError("");
                }}
                onConfirm={handleConfirmCreateFile}
                error={modalError}
            />

            <DeleteConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDeleteFile}
                fileName={fileToDeleteId ? files[fileToDeleteId]?.name : ""}
            />
        </div>
    );
}