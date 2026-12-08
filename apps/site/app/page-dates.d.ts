/** The day each page's content last changed, by page path. Built from the repository's history. */
declare module "virtual:page-dates" {
  const dates: Record<string, string>;
  export default dates;
}
