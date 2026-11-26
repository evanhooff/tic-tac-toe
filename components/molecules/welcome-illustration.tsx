const marks = ['×', '', '○', '', '×', '', '', '○', '']

export default function WelcomeIllustration() {
  return (
    <div
      className="relative mb-5 flex h-36 items-center justify-center max-md:mb-4 max-md:h-32"
      aria-hidden="true"
    >
      <span className="absolute left-[53px] top-[25px] -rotate-[14deg] font-serif text-[42px] text-[#d3a36e]">
        ×
      </span>
      <span className="absolute right-[46px] bottom-[19px] font-serif text-[45px] text-[#8fa88b]">
        ○
      </span>
      <div className="grid size-[133px] shrink-0 rotate-[-5deg] grid-cols-3 grid-rows-3 gap-[3px] rounded-lg bg-[#f3f2eb] p-[5px] shadow-[0_8px_22px_rgba(74,89,74,.08)] max-md:size-[118px] [&_i]:grid [&_i]:min-h-0 [&_i]:min-w-0 [&_i]:place-items-center [&_i]:rounded [&_i]:bg-card [&_i]:font-sans [&_i]:text-[27px] [&_i]:not-italic [&_i]:text-[#65826b] [&_i:nth-child(3)]:text-[#cb9a65] [&_i:nth-child(8)]:text-[#cb9a65]">
        {marks.map((mark, index) => (
          <i key={index}>{mark}</i>
        ))}
      </div>
    </div>
  )
}
