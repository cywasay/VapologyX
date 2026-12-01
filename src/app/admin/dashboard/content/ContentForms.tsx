"use client";

import type { AboutText, HomeText, Question, Section, SiteContent, StoreText, StoryStep } from "@/lib/site-content";
import { ListEditor, TextBox } from "./ContentFields";

type FormProps<K extends keyof SiteContent> = { value: SiteContent[K]; onChange: (value: SiteContent[K]) => void };

export function StoreForm({ value, onChange }: FormProps<"store">) {
  const set = (key: keyof StoreText) => (text: string) => onChange({ ...value, [key]: text });
  return <>
    <TextBox label="Full address" value={value.address} onChange={set("address")} hint="(footer, Contact, home page)" />
    <TextBox label="Short address" value={value.shortAddress} onChange={set("shortAddress")} hint="(the small Visit card on Contact)" />
    <TextBox label="Mobile / phone" value={value.phone} onChange={set("phone")} hint="(the Call and WhatsApp buttons use this number)" />
    <TextBox label="Google Maps link" value={value.mapLink} onChange={set("mapLink")} max={500} hint="(starts with https://)" />
    <TextBox label="Opening hours, full sentence" value={value.hours} onChange={set("hours")} hint="(footer and store details)" />
    <TextBox label="Opening days, short" value={value.hoursDays} onChange={set("hoursDays")} hint="(Hours card on Contact, e.g. 7 days a week)" />
    <TextBox label="Opening times, short" value={value.hoursTime} onChange={set("hoursTime")} hint="(Hours card on Contact)" />
    <TextBox label="Note under the hours" value={value.hoursNote} onChange={set("hoursNote")} />
  </>;
}

export function HomeForm({ value, onChange }: FormProps<"home">) {
  const set = (key: Exclude<keyof HomeText, "heroLines">) => (text: string) => onChange({ ...value, [key]: text });
  const setLine = (index: number) => (text: string) => onChange({ ...value, heroLines: value.heroLines.map((line, at) => at === index ? text : line) });
  return <>
    <h3 className="admin-subtitle">Big headline at the top</h3>
    <TextBox label="Line 1" value={value.heroLines[0]} onChange={setLine(0)} max={40} />
    <TextBox label="Line 2" value={value.heroLines[1]} onChange={setLine(1)} max={40} />
    <TextBox label="Line 3" value={value.heroLines[2]} onChange={setLine(2)} max={40} hint="(shown in lime)" />
    <TextBox label="Text under the headline" long value={value.heroText} onChange={set("heroText")} max={400} />
    <h3 className="admin-subtitle">Visit the store (bottom of the home page and About)</h3>
    <TextBox label="Heading" value={value.visitTitle} onChange={set("visitTitle")} />
    <TextBox label="Text" long value={value.visitText} onChange={set("visitText")} max={400} />
  </>;
}

export function AboutForm({ value, onChange }: FormProps<"about">) {
  const set = (key: "title" | "text" | "devicesText" | "coilsText" | "bottlesText") => (text: string) => onChange({ ...value, [key]: text } as AboutText);
  return <>
    <h3 className="admin-subtitle">Top of the page</h3>
    <TextBox label="Heading" value={value.title} onChange={set("title")} />
    <TextBox label="Text" long value={value.text} onChange={set("text")} />
    <h3 className="admin-subtitle">Our story</h3>
    <p className="admin-note">Type {"{products}"} to show the live number of products.</p>
    <ListEditor<StoryStep> items={value.story} itemName="Step" blank={{ year: "", title: "", text: "" }} onChange={story => onChange({ ...value, story })}
      fields={[{ key: "year", label: "Year or label" }, { key: "title", label: "Heading" }, { key: "text", label: "Text", long: true }]} />
    <h3 className="admin-subtitle">What we stand for</h3>
    <ListEditor<Section> items={value.values} itemName="Point" blank={{ title: "", text: "" }} onChange={values => onChange({ ...value, values })}
      fields={[{ key: "title", label: "Heading" }, { key: "text", label: "Text", long: true }]} />
    <h3 className="admin-subtitle">What we stock (the three cards)</h3>
    <TextBox label="Devices card" long value={value.devicesText} onChange={set("devicesText")} max={300} />
    <TextBox label="Coils card" long value={value.coilsText} onChange={set("coilsText")} max={300} />
    <TextBox label="Bottles card" long value={value.bottlesText} onChange={set("bottlesText")} max={300} />
  </>;
}

export function FaqForm({ value, onChange }: FormProps<"faq">) {
  return <ListEditor<Question> items={value.items} itemName="Question" blank={{ q: "", a: "" }} onChange={items => onChange({ items })}
    fields={[{ key: "q", label: "Question" }, { key: "a", label: "Answer", long: true }]} />;
}

export function SectionsForm({ value, onChange }: FormProps<"shipping" | "terms" | "privacy">) {
  return <ListEditor<Section> items={value.sections} itemName="Section" blank={{ title: "", text: "" }} onChange={sections => onChange({ sections })}
    fields={[{ key: "title", label: "Heading" }, { key: "text", label: "Text", long: true }]} />;
}

export function ContactTextForm({ value, onChange }: FormProps<"contact">) {
  return <TextBox label="Text at the top of the Contact page" long value={value.text} onChange={text => onChange({ text })} max={400} />;
}
