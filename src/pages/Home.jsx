import React from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import DailyDevotional from "../components/DailyDevotional";
import ScripturePause from "../components/ScripturePause";
import ExploreBySeason from "../components/ExploreBySeason";
import DailyRhythm from "../components/DailyRhythm";

const Home = () => {
  return (
    <>
      <Hero />
      <DailyDevotional />
      <ScripturePause />
      {/* <ExploreBySeason /> */}
      <DailyRhythm />
    </>
  );
};

export default Home;
