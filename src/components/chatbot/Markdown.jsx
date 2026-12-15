import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const components = {
  p: (p) => <p className="mb-2 leading-relaxed last:mb-0" {...p} />,
  ul: (p) => <ul className="mb-2 list-disc space-y-1 pl-5 last:mb-0" {...p} />,
  ol: (p) => <ol className="mb-2 list-decimal space-y-1 pl-5 last:mb-0" {...p} />,
  strong: (p) => <strong className="font-semibold" {...p} />,
  h1: (p) => <p className="mb-1.5 font-semibold" {...p} />,
  h2: (p) => <p className="mb-1.5 font-semibold" {...p} />,
  h3: (p) => <p className="mb-1.5 font-semibold" {...p} />,
  a: (p) => <a className="text-primary underline underline-offset-2" target="_blank" rel="noreferrer" {...p} />,
  code: (p) => <code className="rounded bg-muted px-1 py-0.5 text-[12.5px]" {...p} />,
  table: (p) => (
    <div className="my-2 overflow-x-auto rounded-lg border scrollbar-thin">
      <table className="w-full text-[12.5px]" {...p} />
    </div>
  ),
  thead: (p) => <thead className="bg-muted/60" {...p} />,
  th: (p) => <th className="px-2.5 py-1.5 text-left font-medium whitespace-nowrap text-muted-foreground" {...p} />,
  td: (p) => <td className="border-t px-2.5 py-1.5 tabular-nums" {...p} />,
}

export function Markdown({ children }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  )
}
