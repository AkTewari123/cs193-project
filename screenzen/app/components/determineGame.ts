export const determineGame = (creditScore: number): string => {
  if (creditScore > 700) {
    return "meditation";
  } else if (creditScore > 500) {
    // either 0 or 1, coin flip between the two
    return ["meditation", "reaction"][Math.round(Math.random())];
  } else if (creditScore > 300) {
    return ["trivia", "reaction"][Math.round(Math.random())];
  } else {
    return "trivia";
  }
};
