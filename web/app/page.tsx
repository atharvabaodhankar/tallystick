import { createHash } from 'node:crypto'
import Link from 'next/link'
import {
  Book,
  Certificate,
  Collect,
  Design,
  Drip,
  Flat,
  Halves,
  PickFile,
  Quote,
  ReadFile,
  SmallPop,
  Tray,
} from '@/components/art'
import { CodeTabs } from '@/components/code-tabs'
import { Close, Copy, Download, Link as LinkIcon, Lock, Plus } from '@/components/icons'
import { MeltDemo } from '@/components/melt-demo'
import { Pile } from '@/components/pile'
import { SiteShell } from '@/components/site-shell'
import { env } from '@/lib/env'
import { samples } from '@/lib/samples'

const original = 'Invoice 2041: 12 desks, paid in full on 14 March.'

const papers = [
  'Rent agreements',
  'Invoices',
  'Photos',
  'Design work',
  'Certificates',
  'Meeting notes',
  'Exam results',
  'Medical bills',
]

const homework = [
  'Install a crypto wallet',
  'Guard 12 secret words forever',
  'Buy coins to pay the fees',
  'Learn to write a smart contract',
  'Launch it and hope it works',
]

const examples = [
  {
    Art: Flat,
    title: 'Moving into a flat',
    text: 'Take photos on day one and freeze them. When you move out, they help show the scratch on the wall was already there.',
  },
  {
    Art: Quote,
    title: 'Agreeing on a price',
    text: 'Freeze the quote you both said yes to. If ₹14,000 becomes ₹40,000 later, you can show which copy is the real one.',
  },
  {
    Art: Certificate,
    title: 'Giving out certificates',
    text: 'A college freezes each certificate it gives. An employer can check the file in seconds and spot an edited one.',
  },
  {
    Art: Design,
    title: 'Showing your design',
    text: 'Freeze your artwork before you send it to anyone. Later you can show that this exact file existed on that day.',
  },
]

const yourSteps = [
  {
    Art: PickFile,
    title: 'Pick a file',
    text: 'A photo, a PDF, a contract, anything. It stays on your phone or computer. We never get a copy.',
  },
  {
    Art: Tray,
    title: 'Wait a few minutes',
    text: 'Freezing usually takes about five minutes. You can close the page and carry on with your day.',
  },
  {
    Art: Halves,
    title: 'Share the proof',
    text: 'Send a link. Anyone can check their copy against yours, and they don’t need an account.',
  },
]

const ourSteps = [
  {
    Art: ReadFile,
    title: 'Your browser reads the file',
    text: 'It happens right on your phone or computer. The file is not uploaded, and we can’t see it.',
    where: 'On your device',
  },
  {
    Art: SmallPop,
    title: 'It makes a fingerprint',
    text: 'A short code made from every letter in the file. Change one letter and the whole code changes. Nobody can turn the code back into your file.',
    where: 'On your device',
  },
  {
    Art: Collect,
    title: 'We collect a tray',
    text: 'Every few minutes we gather all the new fingerprints and lock them in together. We pay the blockchain fee, not you.',
    where: 'At Tallystick',
  },
  {
    Art: Book,
    title: 'It goes on the blockchain',
    text: 'Think of it as a public book. Many computers around the world keep the same copy, so nobody can quietly edit it. Not even us.',
    where: 'Out in the open',
  },
]

const extras = [
  { Icon: LinkIcon, title: 'Share it with a link', text: 'Or print the proof and keep it with your papers.' },
  {
    Icon: Copy,
    title: 'Freeze many at once',
    text: 'Add ten photos together. Each one gets its own proof.',
  },
  {
    Icon: Lock,
    title: 'Your file stays yours',
    text: 'It never leaves your device, so we can’t see it or lose it.',
  },
  {
    Icon: Download,
    title: 'It works without us',
    text: 'Save your proof. It still works even if Tallystick shuts down.',
  },
]

const questions = [
  {
    q: 'Do I need crypto or a wallet?',
    a: 'No. You sign up with an email, like any other website. We take care of the blockchain part and pay its fees.',
  },
  {
    q: 'Why use a blockchain at all?',
    a: 'So you don’t have to trust us. If the dates sat in our own database, we could change them. On a blockchain nobody can, and anyone can check.',
  },
  {
    q: 'Can other people see my file?',
    a: 'No. Your file stays on your device. Only its fingerprint, a short code, is public. If your text is very short, like a phone number, someone could guess it, so freeze a longer document instead.',
  },
  {
    q: 'What does a proof really prove?',
    a: 'That this exact file existed by a certain date and hasn’t changed since. It doesn’t prove who made it, or that what it says is true.',
  },
  {
    q: 'Can I use it in court?',
    a: 'It can support your case, but rules differ from place to place. Ask a lawyer about yours.',
  },
  {
    q: 'I edited my file on purpose. Now what?',
    a: 'Just freeze the new version too. Each version keeps its own proof and date.',
  },
]

export default function Home() {
  const hash = `0x${createHash('sha256').update(original).digest('hex')}`
  return (
    <SiteShell>
      <div className="landing">
        <section className="hero">
          <h1>
            Freeze any file. <br />
            Prove it never changed.
          </h1>
          <p>It’s blockchain proof without the blockchain part. No wallet, no coins, no tech skills.</p>
          <div className="actions">
            <Link className="button button-primary button-large" href="/sign-up">
              Freeze a file
            </Link>
            <a className="button button-large" href="#try">
              Try it first
            </a>
          </div>
          <Pile />
        </section>

        <section id="try" className="try paint">
          <Drip from="var(--drip)" />
          <MeltDemo original={original} originalHash={hash} />
        </section>

        <div className="belt">
          <div className="belt-in">
            {[false, true].map((copy) => (
              <ul key={String(copy)} aria-hidden={copy || undefined}>
                {papers.map((paper) => (
                  <li key={paper}>{paper}</li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        <section id="blockchain" className="area area-first">
          <h2>“I don’t know blockchain” is no longer an excuse</h2>
          <p className="area-lead">You get the proof. We do the homework.</p>
          <div className="swap">
            <div className="swap-old rise paint">
              <h3>The usual way</h3>
              <ul>
                {homework.map((item) => (
                  <li key={item}>
                    <Close size={20} /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="swap-new rise paint">
              <h3>With Tallystick</h3>
              <p className="swap-big">Pick a file.</p>
              <p>That’s the whole list. The wallet, the fees and the smart contract are our problem now.</p>
              <p className="swap-dev">
                Building an app? It’s one API call: <code>POST /v1/records</code>
              </p>
            </div>
          </div>
        </section>

        <section id="examples" className="area area-sky">
          <h2>When would I use this?</h2>
          <p className="area-lead">Any time you may need to say “this is the original.”</p>
          <ul className="examples">
            {examples.map(({ Art, title, text }) => (
              <li key={title} className="rise paint">
                <Art />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="how" className="area area-sand">
          <h2>You do three small things</h2>
          <ol className="moves">
            {yourSteps.map(({ Art, title, text }) => (
              <li key={title} className="rise">
                <Art />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="area area-sky area-left">
          <h2>And here’s what we do</h2>
          <p className="area-lead">Let’s follow one file, “Rent agreement.pdf”, all the way through.</p>
          <ol className="journey">
            {ourSteps.map(({ Art, title, text, where }, i) => (
              <li key={title}>
                <div className="journey-art">
                  <Art />
                  {Art === SmallPop && <code>7f3a91…c21e</code>}
                </div>
                <h3>
                  {i + 1}. {title}
                </h3>
                <p>{text}</p>
                <p className="where">{where}</p>
              </li>
            ))}
          </ol>
          <div className="later">
            <h3>Later, someone checks a copy</h3>
            <p>
              Their browser makes a fingerprint of their file and we look for it on the blockchain. Same
              fingerprint means it’s the original. A different one means something changed.
            </p>
          </div>
        </section>

        <section className="area area-extras">
          <h2>Nice things to know</h2>
          <ul className="extras">
            {extras.map(({ Icon, title, text }) => (
              <li key={title}>
                <Icon size={52} />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="developers" className="developers">
          <Drip from="var(--bg)" flip />
          <div className="developers-in">
            <div>
              <h2>Blockchain is just an API now</h2>
              <p>
                No Solidity. No wallet. No gas. One request freezes a file’s fingerprint, another checks it.
                If you can call an API, you can build on a blockchain.
              </p>
              <div className="actions">
                <Link className="button button-large" href="/app/keys">
                  Get an API key
                </Link>
                <Link className="button button-large" href="/docs">
                  Read the docs
                </Link>
              </div>
            </div>
            <CodeTabs samples={samples(env.apiUrl)} />
          </div>
        </section>

        <section id="questions" className="questions paint">
          <div className="questions-in">
            <h2>Questions people ask</h2>
            <div>
              {questions.map(({ q, a }, i) => (
                <details key={q} open={i === 0}>
                  <summary>
                    {q} <Plus size={26} />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="closing">
          <h2>Get it on ice</h2>
          <Link className="button button-large" href="/sign-up">
            Freeze your first file
          </Link>
          <p className="giant" aria-hidden="true">
            {[...'Tallystick'].map((letter, i) => (
              <span key={i}>{letter}</span>
            ))}
          </p>
        </section>
      </div>
    </SiteShell>
  )
}
