export function ListingFacts({ cost, eligibility, location, schedule, className }: {
  cost: string; eligibility: string; location: string; schedule: string; className?: string;
}) {
  return (
    <dl className={className}>
      <div><dt>Cost</dt><dd>{cost}</dd></div>
      <div><dt>Who can join</dt><dd>{eligibility}</dd></div>
      <div><dt>Where</dt><dd>{location}</dd></div>
      <div><dt>When</dt><dd>{schedule}</dd></div>
    </dl>
  );
}
