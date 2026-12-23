import AudioPlayer from "./AudioPlayer";

export default function AudioProof() {
  return (
    <section className="px-3 sm:px-5">
      <div data-r="" className="blue on-dark mx-auto max-w-[92rem] rounded-[2rem] py-[clamp(4rem,9vw,8rem)] sm:rounded-[2.75rem]">
        <div className="container-elevio">
          <h2 className="t-section mx-auto max-w-[16ch] text-center">Ascultă cât de repede răspunde.</h2>
          <p className="mx-auto mt-4 max-w-md text-balance text-center text-lg leading-snug text-white/90">
            Un apel real, preluat de unul dintre agenții noștri AI pentru clinici.
          </p>
          <div className="mt-10 sm:mt-16">
            <AudioPlayer src="/audio/agent-call-sample.mp3" />
          </div>
        </div>
      </div>
    </section>
  );
}
