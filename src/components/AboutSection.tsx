import React from "react";
import { Heart } from "lucide-react";

export function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-20 bg-cream-light/80 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-rose/40 text-cocoa">
          <Heart className="h-6 w-6 fill-rose text-cocoa" />
        </div>

        <p className="mt-4 font-script text-2xl font-semibold text-cocoa-light">
          Homemade &amp; personal
        </p>
        <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-cocoa sm:text-4xl">
          A Little About Us
        </h2>

        <div className="mt-6 space-y-4 text-base leading-relaxed text-cocoa/85 sm:text-lg">
          <p>
            Welcome to Grace &amp; Cravings, a little home bakery built on a love
            for baking and all things sweet.
          </p>
          <p>
            Every cookie is made with care, using delicious ingredients and a
            whole lot of love. Whether you&apos;re treating yourself or sharing
            something sweet with someone special, we&apos;re here to make every
            craving worth it.
          </p>
          <p className="font-script text-2xl font-bold text-cocoa">
            Thank you for supporting our little bakery. We can&apos;t wait to
            bake for you!
          </p>
        </div>
      </div>
    </section>
  );
}
