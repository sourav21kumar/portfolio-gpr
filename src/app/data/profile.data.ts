export interface ProfileLinks {
  readonly github: string;
  readonly linkedin: string;
  readonly instagram: string;
  readonly instagramHandle: string;
}

export interface Profile {
  readonly name: string;
  readonly email: string;
  readonly portrait: string;
  readonly creatorPortrait: string;
  readonly links: ProfileLinks;
}

export const PROFILE: Profile = {
  name: "Gayani Polireddy",
  email: "gayanis.work@gmail.com",
  portrait: "/assets/images/portrait.jpeg",
  creatorPortrait: "/assets/images/gayani_creator.jpg",
  links: {
    github: "https://github.com/Gayanireddy",
    linkedin: "https://linkedin.com/in/gayani-reddy-profile",
    instagram: "https://www.instagram.com/just.gayani_/",
    instagramHandle: "@just.gayani_"
  }
};

export const RESUME_URL = '/assets/resume/Gayani_Polireddy_Resume.pdf';
export const RESUME_FILE_NAME = 'Gayani_Polireddy_Resume.pdf';
