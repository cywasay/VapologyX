import { getSiteContent } from "@/lib/site-content-server";

// What the shop stands for, edited in Admin → Site text → About.
export async function AboutValues() {
  const { about: { values } } = await getSiteContent();
  return <section className="shell section" aria-labelledby="about-values-title">
    <div className="about-values">
      <h2 id="about-values-title">What we stand for</h2>
      <ol>
        {values.map((value, index) => <li key={index}>
          <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <div><h3>{value.title}</h3><p>{value.text}</p></div>
        </li>)}
      </ol>
    </div>
  </section>;
}
