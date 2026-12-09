export function StudyGroupGuide({ signedIn = false, sample = false }: { signedIn?: boolean; sample?: boolean }) {
  return <section className="my-5 rounded-2xl border border-[#cadbd4] bg-white p-4" aria-label="How study groups work">
    <h2 className="text-base font-bold">Find someone to study with</h2>
    <p className="my-2 text-sm leading-6">Topic ideas include algebra homework, SAT practice, and coding.</p>
    <ol className="list-decimal space-y-1 pl-5 text-sm leading-6">
      {!signedIn && !sample && <li>Sign in or create an account.</li>}
      <li>{sample ? "Choose a sample Smart Profile." : "Complete your Smart Profile to see groups that fit your grade."}</li>
      <li>Pick a group to join or start one of your own.</li>
    </ol>
    <p className="mt-2 text-sm leading-6">Meeting details are shared with eligible members. New groups need moderator approval.</p>
  </section>;
}
