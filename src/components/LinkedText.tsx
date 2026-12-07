// 글 속의 http(s) 주소만 링크로 바꿔요. 다른 글자는 그대로 보여줘요.
export function LinkedText({ text }: { text: string }) {
  // 괄호로 감싼 split이라 홀수 번째가 주소예요
  return text.split(/(https?:[/][/][^ \t\r\n<>"']+)/g).map((part, i) =>
    i % 2 === 1 ? (
      <a key={i} href={part} target="_blank" rel="noreferrer" className="break-all text-accent underline">
        {part}
      </a>
    ) : (
      part
    ),
  )
}
