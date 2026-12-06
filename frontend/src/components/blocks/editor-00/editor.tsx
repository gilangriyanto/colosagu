import { $generateHtmlFromNodes, $generateNodesFromDOM } from "@lexical/html"
import {
  InitialConfigType,
  LexicalComposer,
} from "@lexical/react/LexicalComposer"
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin"
import { $getRoot, $insertNodes, type LexicalEditor } from "lexical"

import { editorTheme } from "@/components/editor/themes/editor-theme"
import { TooltipProvider } from "@/components/ui/tooltip"

import { nodes } from "./nodes"
import { Plugins } from "./plugins"

const editorConfig: InitialConfigType = {
  namespace: "Editor",
  theme: editorTheme,
  nodes,
  onError: (error: Error) => {
    console.error(error)
  },
}

/** Isi editor dari HTML yang tersimpan di database. */
function loadHtml(html: string) {
  return (editor: LexicalEditor) => {
    const dom = new DOMParser().parseFromString(html, "text/html")
    const lexicalNodes = $generateNodesFromDOM(editor, dom)
    $getRoot().clear().select()
    $insertNodes(lexicalNodes)
  }
}

/**
 * Editor artikel. Menerima & menghasilkan HTML.
 * HTML ini disanitasi ulang oleh server sebelum disimpan.
 */
export function Editor({
  initialHtml,
  onHtmlChange,
}: {
  initialHtml?: string
  onHtmlChange: (html: string) => void
}) {
  return (
    <div className="bg-background overflow-hidden rounded-lg border shadow">
      <LexicalComposer
        initialConfig={{
          ...editorConfig,
          ...(initialHtml ? { editorState: loadHtml(initialHtml) } : {}),
        }}
      >
        <TooltipProvider>
          <Plugins />

          <OnChangePlugin
            ignoreSelectionChange={true}
            onChange={(editorState, editor) => {
              editorState.read(() => {
                onHtmlChange($generateHtmlFromNodes(editor, null))
              })
            }}
          />
        </TooltipProvider>
      </LexicalComposer>
    </div>
  )
}
