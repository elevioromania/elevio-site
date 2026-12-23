/** Pașii numerotați, pe aceeași linie. */
export default function StepsGrid({
  steps,
}: {
  steps: { title: string; text: string }[];
}) {
  return (
    <ol className="grid gap-x-10 gap-y-12 md:grid-cols-3">
      {steps.map((step, i) => (
        <li key={step.title}>
          <span className="block text-[3.5rem] font-semibold leading-none tracking-[-0.05em] text-elevio-primary">
            {i + 1}
          </span>
          <h3 className="t-card mt-5">{step.title}</h3>
          <p className="t-muted mt-2.5">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
