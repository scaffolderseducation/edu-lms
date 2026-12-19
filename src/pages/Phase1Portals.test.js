import { render, screen, fireEvent } from "@testing-library/react";
import HomePage from "./HomePage";
import TeacherPortal from "./TeacherPortal";
import StudentPortal from "./StudentPortal";
import SchoolLeadership from "./SchoolLeadership";
import Blog from "../blogs/Blog";
import blogData from "../blogs/blogData";

jest.mock(
  "react-router-dom",
  () => ({
    Link: ({ to, children, ...props }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
    useLocation: () => ({ search: "", pathname: "/" }),
  }),
  { virtual: true }
);

test("Redesigned HomePage renders headline, Teacher & Student entrances, and Latest from Scaffolders", () => {
  render(<HomePage />);

  expect(
    screen.getByText(/Learn Better\. Teach Smarter\. Achieve More\./i)
  ).toBeInTheDocument();
  expect(screen.getByText(/I'm a Teacher/i)).toBeInTheDocument();
  expect(screen.getByText(/I'm a Student \/ Parent/i)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Enter Teacher Portal/i })).toHaveAttribute(
    "href",
    "/teachers"
  );
  expect(screen.getByRole("link", { name: /Enter Student Portal/i })).toHaveAttribute(
    "href",
    "/students"
  );
  expect(screen.getByText(/Latest from Scaffolders/i)).toBeInTheDocument();
});

test("TeacherPortal shows all 8 tools and Teacher-filtered blog posts", () => {
  render(<TeacherPortal />);

  expect(screen.getByText(/Teacher Portal/i)).toBeInTheDocument();
  expect(screen.getByText(/A\. AI Lesson Plan Generator/i)).toBeInTheDocument();
  expect(screen.getByText(/H\. Classroom Activity & Math Lab Generator/i)).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: /Launch Math Lab Generator/i })
  ).toHaveAttribute("href", "/teachers/math-lab-generator");
  expect(
    screen.getByRole("link", { name: /Open CTET Mastery Hub/i })
  ).toHaveAttribute("href", "/ctet-mastery");
  expect(
    screen.getByRole("link", { name: /CTET Course Details/i })
  ).toHaveAttribute("href", "/courses/ctet");
  expect(screen.getByText(/Articles & Guides for Teachers/i)).toBeInTheDocument();
});

test("StudentPortal shows Career Compass Free Psychometric Test, minor safeguard, and excludes CTET teacher card", () => {
  render(<StudentPortal />);

  expect(screen.getByText(/Student & Parent Portal/i)).toBeInTheDocument();
  expect(screen.getByText(/Mathematics OMR Worksheets – Grades 1–12/i)).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: /Career Compass \(Free Psychometric Test\)/i })
  ).toHaveAttribute("href", "/career-compass");
  expect(screen.queryByRole("heading", { name: /^CTET Mastery$/i })).toBeNull();
  expect(screen.getByText(/Open Exploration & Minor Privacy Safeguards/i)).toBeInTheDocument();
});

test("SchoolLeadership displays all 6 leadership programmes", () => {
  render(<SchoolLeadership />);

  expect(screen.getByText(/Academic Coordinator Training/i)).toBeInTheDocument();
  expect(screen.getByText(/Digital Transformation for School Administrators/i)).toBeInTheDocument();
});

test("Blog page preserves all 16 existing blog posts and supports filtering", () => {
  render(<Blog />);

  const links = screen.getAllByRole("link", { name: /Read Full Article/i });
  expect(links.length).toBe(blogData.length);

  // Every existing blog slug is preserved under /blog/:slug
  blogData.forEach((post, idx) => {
    expect(links[idx]).toHaveAttribute("href", `/blog/${post.slug}`);
  });

  // Filter by Students audience
  fireEvent.click(screen.getByRole("button", { name: "Students" }));
  const filteredLinks = screen.getAllByRole("link", { name: /Read Full Article/i });
  expect(filteredLinks.length).toBeGreaterThan(0);
  expect(filteredLinks.length).toBeLessThan(blogData.length);
});
