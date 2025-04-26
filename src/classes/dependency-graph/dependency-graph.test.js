import { describe, expect, test, beforeEach } from "@jest/globals";
import { DependencyGraph } from "./dependency-graph.js";

describe("Building the graph", () => {
  /** @type {DependencyGraph} */
  let dependencyGraph;

  beforeEach(() => {
    dependencyGraph = new DependencyGraph();
  });

  test("add dependency with a cycle", () => {
    expect(() => dependencyGraph.addDependency("A", "B", null)).not.toThrow();
    expect(() => dependencyGraph.addDependency("B", "A", null)).not.toThrow();
  });
});

describe("Using the graph", () => {
  /** @type {DependencyGraph} */
  let dependencyGraph;

  beforeEach(() => {
    dependencyGraph = new DependencyGraph();

    /**
     *
     *     C
     *   /
     * A
     *   \
     *     B
     *       \
     *         D
     *
     * (all with cause 0)
     */
    dependencyGraph.addDependency("A", "B", 0);
    dependencyGraph.addDependency("A", "C", 0);
    dependencyGraph.addDependency("B", "D", 0);
  });

  test("get dependencies by source", () => {
    expect(dependencyGraph.recursiveGetDependentsBySource(null)).toEqual([]);
    expect(dependencyGraph.recursiveGetDependentsBySource("A")).toEqual(expect.arrayContaining(["B", "C", "D"]));
    expect(dependencyGraph.recursiveGetDependentsBySource("B")).toEqual(["D"]);
    expect(dependencyGraph.recursiveGetDependentsBySource("C")).toEqual([]);

    dependencyGraph.addDependency("A", "B", 0); // duplicate entry
    dependencyGraph.addDependency("A", "B", 1); // duplicate with different cause

    expect(dependencyGraph.recursiveGetDependentsBySource(null)).toEqual([]);
    expect(dependencyGraph.recursiveGetDependentsBySource("A")).toEqual(expect.arrayContaining(["B", "C", "D"]));
    expect(dependencyGraph.recursiveGetDependentsBySource("B")).toEqual(["D"]);
    expect(dependencyGraph.recursiveGetDependentsBySource("C")).toEqual([]);
  });

  test("get dependencies by source with a cycle", () => {
    dependencyGraph.addDependency("B", "A", 0);
    expect(() => dependencyGraph.recursiveGetDependentsBySource("A")).toThrow(/Cycle found/);
  });

  test("remove dependencies by cause", () => {
    expect(() => dependencyGraph.removeDependenciesByCause(null)).not.toThrow();

    expect(dependencyGraph.recursiveGetDependentsBySource("A")).toEqual(expect.arrayContaining(["B", "C", "D"]));
    expect(dependencyGraph.recursiveGetDependentsBySource("B")).toEqual(["D"]);
    expect(dependencyGraph.recursiveGetDependentsBySource("C")).toEqual([]);

    dependencyGraph.addDependency("A", "B", 1);

    dependencyGraph.removeDependenciesByCause(0);

    // "D" is removed because no causes for source "B" remain
    expect(dependencyGraph.recursiveGetDependentsBySource("A")).toEqual(expect.arrayContaining(["B", "C"]));
    // Removed because no causes for source remain
    expect(dependencyGraph.recursiveGetDependentsBySource("B")).toEqual([]);
    // Removed because no causes for source remain
    expect(dependencyGraph.recursiveGetDependentsBySource("C")).toEqual([]);

    dependencyGraph.removeDependenciesByCause(1);

    expect(dependencyGraph.recursiveGetDependentsBySource("A")).toEqual([]);
  });

  test("ignore duplicate dependents", () => {
    dependencyGraph.addDependency("B", "D", 0);

    expect(dependencyGraph.recursiveGetDependentsBySource("B")).toEqual(["D"]);
  });
});
