import { Fragment } from "react";

function renderInline(text, keyPrefix) {
  const pattern = /(\*\*.+?\*\*|`[^`]+`|\*[^*]+\*)/g;

  return text.split(pattern).map((part, index) => {
    const key = `${keyPrefix}-${index}`;

    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return <code className="gemini-inline-code" key={key}>{part.slice(1, -1)}</code>;
    }

    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }

    return <Fragment key={key}>{part}</Fragment>;
  });
}

function renderTextSection(text, sectionIndex) {
  const lines = text.split("\n");
  const elements = [];
  let paragraph = [];
  let listItems = [];
  let listType = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      elements.push(
        <p key={`p-${sectionIndex}-${elements.length}`}>
          {renderInline(paragraph.join(" "), `p-${sectionIndex}-${elements.length}`)}
        </p>
      );
      paragraph = [];
    }
  };

  const flushList = () => {
    if (listItems.length) {
      const List = listType === "ordered" ? "ol" : "ul";
      elements.push(
        <List key={`list-${sectionIndex}-${elements.length}`}>
          {listItems.map((item, index) => (
            <li key={index}>{renderInline(item, `li-${sectionIndex}-${index}`)}</li>
          ))}
        </List>
      );
      listItems = [];
      listType = null;
    }
  };

  lines.forEach((line) => {
    const trimmed = line.trim();

    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
    const bullet = trimmed.match(/^(?:[-*•])\s+(.+)$/);
    const numbered = trimmed.match(/^\d+[.)]\s+(.+)$/);

    if (!trimmed || /^([-*_]\s*){3,}$/.test(trimmed)) {
      flushParagraph();
      flushList();
      return;
    }

    if (heading) {
      flushParagraph();
      flushList();
      const Heading = `h${heading[1].length}`;
      elements.push(
        <Heading key={`h-${sectionIndex}-${elements.length}`}>
          {renderInline(heading[2], `h-${sectionIndex}-${elements.length}`)}
        </Heading>
      );
      return;
    }

    if (bullet || numbered) {
      flushParagraph();
      const nextType = numbered ? "ordered" : "unordered";

      if (listType && listType !== nextType) flushList();

      listType = nextType;
      listItems.push((bullet || numbered)[1]);
      return;
    }

    flushList();

    if (trimmed.startsWith(">")) {
      flushParagraph();
      elements.push(
        <blockquote key={`quote-${sectionIndex}-${elements.length}`}>
          {renderInline(trimmed.replace(/^>\s?/, ""), `quote-${sectionIndex}`)}
        </blockquote>
      );
      return;
    }

    paragraph.push(trimmed);
  });

  flushParagraph();
  flushList();

  return elements;
}

export default function GeminiResponse({ content }) {
  const sections = String(content || "").split(/(```[\s\S]*?```)/g);

  return (
    <div className="gemini-response">
      {sections.map((section, index) => {
        if (section.startsWith("```") && section.endsWith("```")) {
          const code = section
            .replace(/^```[^\n]*\n?/, "")
            .replace(/\n?```$/, "");

          return (
            <pre className="gemini-code-block" key={`code-${index}`}>
              <code>{code}</code>
            </pre>
          );
        }

        return (
          <Fragment key={`section-${index}`}>
            {renderTextSection(section, index)}
          </Fragment>
        );
      })}
    </div>
  );
}
