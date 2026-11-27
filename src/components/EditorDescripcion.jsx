import { useEffect } from "react";
import { useEditor, EditorContent, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { descripcionComoHTML, sanitizarDescripcion, LIMITE_DESCRIPCION } from "../js/descripcionEnriquecida";
import "./EditorDescripcion.css";

export default function EditorDescripcion({ valor, onChange, disabled = false }) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: false, underline: false })],
    content: descripcionComoHTML(valor),
    immediatelyRender: false,
    editable: !disabled,
    editorProps: { attributes: { class: "pc-editor-contenido", "aria-label": "Descripción larga del producto", id: "descripcionLarga" } },
    onUpdate: ({ editor: actual }) => onChange(actual.isEmpty ? "" : sanitizarDescripcion(actual.getHTML())),
  });
  useEffect(() => {
    if (!editor) return;
    const html = descripcionComoHTML(valor);
    if ((editor.isEmpty && !html) || sanitizarDescripcion(editor.getHTML()) === html) return;
    editor.commands.setContent(html || "<p></p>", { emitUpdate: false });
  }, [editor, valor]);
  useEffect(() => { editor?.setEditable(!disabled, false); }, [editor, disabled]);
  const activos = useEditorState({ editor, selector: ({ editor: e }) => ({
    bold: !!e?.isActive("bold"), italic: !!e?.isActive("italic"), heading: !!e?.isActive("heading", { level: 2 }),
    bulletList: !!e?.isActive("bulletList"), orderedList: !!e?.isActive("orderedList"),
  }) });
  if (!editor) return <p>Cargando editor…</p>;
  const herramientas = [
    ["Negrita", "bi-type-bold", "bold", () => editor.chain().focus().toggleBold().run()],
    ["Cursiva", "bi-type-italic", "italic", () => editor.chain().focus().toggleItalic().run()],
    ["Título", "bi-type-h2", "heading", () => editor.chain().focus().toggleHeading({ level: 2 }).run()],
    ["Viñetas", "bi-list-ul", "bulletList", () => editor.chain().focus().toggleBulletList().run()],
    ["Lista numerada", "bi-list-ol", "orderedList", () => editor.chain().focus().toggleOrderedList().run()],
    ["Deshacer", "bi-arrow-counterclockwise", null, () => editor.chain().focus().undo().run()],
    ["Rehacer", "bi-arrow-clockwise", null, () => editor.chain().focus().redo().run()],
  ];
  return <div className="pc-editor">
    <div className="pc-editor-barra" role="group" aria-label="Formato de descripción">
      {herramientas.map(([nombre, icono, clave, accion]) => <button key={nombre} type="button" title={nombre} aria-label={nombre} aria-pressed={clave ? !!activos?.[clave] : undefined} disabled={disabled} onClick={accion} className={clave && activos?.[clave] ? "activo" : ""}><i className={`bi ${icono}`} aria-hidden="true" /> {nombre}</button>)}
    </div>
    <EditorContent editor={editor} />
    <small className={descripcionComoHTML(valor).length > LIMITE_DESCRIPCION ? "adminx-error" : "pc-editor-contador"}>{descripcionComoHTML(valor).length}/{LIMITE_DESCRIPCION} caracteres almacenados (incluye formato)</small>
  </div>;
}
