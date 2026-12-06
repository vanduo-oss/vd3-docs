import { computed } from "vue";
import { useRoute } from "vue-router";
import { nav, type NavPage, type NavTree } from "@/nav";

export function findNavParent(
  routePath: string,
  tree: NavTree = nav,
): NavPage | null {
  for (const page of tree.pages) {
    if (page.children?.some((child) => child.route === routePath)) {
      return page;
    }
  }
  return null;
}

export function useNavParent() {
  const route = useRoute();
  return computed(() => findNavParent(route.path));
}
