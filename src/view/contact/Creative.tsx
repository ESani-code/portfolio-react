import Footer from "./Footer";
import { creativeLinks } from "./Links";

const Creative = () => {
  return (
    <Footer
      eyebrow="// What's next?"
      headline={["Let's create", "something bold."]}
      blurb="Got a brand, campaign or event that needs visuals people remember? I'm open to freelance projects and creative collaborations, from posters to motion pieces to full video edits."
      links={creativeLinks}
      wordmark="Design Labs"
      credit="Design Labs"
    />
  );
};

export default Creative;
