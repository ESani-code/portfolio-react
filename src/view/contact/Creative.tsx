import Footer from "./Footer";
import { creativeLinks } from "./Links";

const Creative = () => {
  return (
    <Footer
      eyebrow="Let's collaborate"
      headline={["Let's create", "something bold."]}
      blurb={`Ready to bring your ideas to life? \nLet's collaborate and make something extraordinary together. Reach out and let's start the conversation.`}
      links={creativeLinks}
      wordmark="Design Labs"
      credit="Design Labs"
    />
  );
};

export default Creative;
