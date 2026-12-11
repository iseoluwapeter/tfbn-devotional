import React from "react";

const Encouragement = () => {
  return (
    <section className="bg-[#ECECF5] font-poppins">
      <div className="mx-auto max-w-6xl px-6 py-14 sm:py-16">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#11117C]">
          Start small. Return often.
        </p>

        <h2 className="mt-8 max-w-xl font-['Lora',serif] text-3xl font-normal leading-snug text-[#11117C] sm:text-4xl">
          You don't have to do it perfectly.
          <br className="hidden sm:block" /> Just make a little room.
        </h2>

        <p className="mt-6 text-[15px] text-gray-500">
          Five quiet minutes can be a beautiful beginning.
        </p>
      </div>
    </section>
  );
};

export default Encouragement;
