'use client';

import { useEffect, useRef } from 'react';
import {
    FaBold,
    FaItalic,
    FaUnderline,
    FaStrikethrough,
    FaListUl,
    FaListOl,
    FaAlignLeft,
    FaAlignCenter,
    FaAlignRight,
    FaAlignJustify,
    FaQuoteRight,
    FaCode,
    FaLink,
    FaUndo,
    FaRedo,
    FaRemoveFormat,
} from 'react-icons/fa';

const TOOLBAR_BUTTON_CLASS =
    'inline-flex h-7 w-7 items-center justify-center rounded-md text-[#374151] transition-colors hover:bg-[#FEF3C7] hover:text-[#92400E]';

function Divider() {
    return <span aria-hidden="true" className="mx-1 h-4 w-px bg-[#E2E6EC]" />;
}

export default function RichTextEditor({
    value = '',
    onChange,
    placeholder = 'Write a formatted description...',
}) {
    const editorRef = useRef(null);

    // Sync external value (e.g., modal open / edit mode / reset)
    useEffect(() => {
        const el = editorRef.current;
        if (!el) return;
        const nextHtml = value || '';
        if (el.innerHTML !== nextHtml) {
            el.innerHTML = nextHtml;
        }
    }, [value]);

    const emitChange = () => {
        if (!editorRef.current) return;
        const html = editorRef.current.innerHTML;
        const isEmpty =
            html === '<br>' || html === '<p><br></p>' || html.trim() === '';
        onChange?.(isEmpty ? '' : html);
    };

    const runCommand = (command, arg = null) => {
        const el = editorRef.current;
        if (!el) return;
        el.focus();
        document.execCommand(command, false, arg);
        emitChange();
    };

    const handleFormatBlock = (tag) => {
        runCommand('formatBlock', tag);
    };

    const handleInsertLink = () => {
        const url = window.prompt('Enter URL (https://...)');
        if (!url) return;
        const trimmed = url.trim();
        if (!/^https?:\/\//i.test(trimmed)) return;
        runCommand('createLink', trimmed);
    };

    return (
        <div className="overflow-hidden rounded-xl border border-[#D1D5DB] bg-white focus-within:border-[#B45309]">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-0.5 border-b border-[#E2E6EC] bg-[#FAF8F5] px-2 py-1.5">
                <select
                    aria-label="Text style"
                    defaultValue="P"
                    onChange={(e) => {
                        handleFormatBlock(e.target.value);
                        e.target.blur();
                    }}
                    className="mr-1 h-7 rounded-md border border-[#D1D5DB] bg-white px-2 text-xs font-semibold text-[#374151] outline-none focus:border-[#B45309]"
                >
                    <option value="P">Normal</option>
                    <option value="H2">Heading 2</option>
                    <option value="H3">Heading 3</option>
                    <option value="BLOCKQUOTE">Quote</option>
                </select>

                <Divider />

                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        runCommand('bold');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Bold (Ctrl+B)"
                >
                    <FaBold className="h-3 w-3" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        runCommand('italic');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Italic (Ctrl+I)"
                >
                    <FaItalic className="h-3 w-3" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        runCommand('underline');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Underline (Ctrl+U)"
                >
                    <FaUnderline className="h-3 w-3" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        runCommand('strikeThrough');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Strikethrough"
                >
                    <FaStrikethrough className="h-3 w-3" />
                </button>

                <Divider />

                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        runCommand('insertUnorderedList');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Bullet List"
                >
                    <FaListUl className="h-3 w-3" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        runCommand('insertOrderedList');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Numbered List"
                >
                    <FaListOl className="h-3 w-3" />
                </button>

                <Divider />

                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        runCommand('justifyLeft');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Align Left"
                >
                    <FaAlignLeft className="h-3 w-3" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        runCommand('justifyCenter');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Align Center"
                >
                    <FaAlignCenter className="h-3 w-3" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        runCommand('justifyRight');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Align Right"
                >
                    <FaAlignRight className="h-3 w-3" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        runCommand('justifyFull');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Justify"
                >
                    <FaAlignJustify className="h-3 w-3" />
                </button>

                <Divider />

                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        handleFormatBlock('BLOCKQUOTE');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Blockquote"
                >
                    <FaQuoteRight className="h-3 w-3" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        handleFormatBlock('PRE');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Code Block"
                >
                    <FaCode className="h-3 w-3" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        handleInsertLink();
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Insert Link"
                >
                    <FaLink className="h-3 w-3" />
                </button>

                <Divider />

                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        runCommand('undo');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Undo"
                >
                    <FaUndo className="h-3 w-3" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        runCommand('redo');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Redo"
                >
                    <FaRedo className="h-3 w-3" />
                </button>
                <button
                    type="button"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        runCommand('removeFormat');
                    }}
                    className={TOOLBAR_BUTTON_CLASS}
                    title="Clear Formatting"
                >
                    <FaRemoveFormat className="h-3 w-3" />
                </button>
            </div>

            {/* Editable Area */}
            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={emitChange}
                onBlur={emitChange}
                data-placeholder={placeholder}
                className="min-h-[160px] max-h-[320px] overflow-y-auto px-3.5 py-2.5 text-sm leading-relaxed text-[#111827] outline-none empty:before:pointer-events-none empty:before:text-[#9CA3AF] empty:before:content-[attr(data-placeholder)] [&_a]:text-[#B45309] [&_a]:underline [&_blockquote]:my-2 [&_blockquote]:border-l-4 [&_blockquote]:border-[#B45309] [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-[#4B5563] [&_h2]:mt-3 [&_h2]:mb-1.5 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mt-2.5 [&_h3]:mb-1 [&_h3]:text-base [&_h3]:font-semibold [&_ol]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:my-2 [&_pre]:rounded-lg [&_pre]:bg-[#F5F7FA] [&_pre]:p-2.5 [&_pre]:font-mono [&_pre]:text-xs [&_ul]:my-1.5 [&_ul]:list-disc [&_ul]:pl-5"
            />
        </div>
    );
}