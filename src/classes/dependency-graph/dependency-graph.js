/**
 * Glossary:
 *
 * "Source"
 * A node that has dependent(s).
 *
 * "Dependent"
 * A node that relies on a source node directly.
 *
 * "Dependency" (or "Dependencies")
 * Source-dependents relationship.
 *
 * "Cause"
 * The reason why a dependency source was added to the graph.
 * (so we can remove them easily)
 *
 * @class
 * @classdesc High-level dependency graph data strucure
 */
export class DependencyGraph {
  /** @type {Map<any, Set<any>>} */
  #dependentsBySource = new Map();

  /** @type {Map<any, Array<any>>} */
  #sourcesByCause = new Map();

  /** @type {Map<any, Set<any>>} */
  #causesBySource = new Map();

  /**
   * @param {any} source
   * @returns {Set<any>} dependents
   */
  #getDependentsBySource(source) {
    if (!this.#dependentsBySource.has(source)) this.#dependentsBySource.set(source, new Set());
    return this.#dependentsBySource.get(source);
  }

  /**
   * @param {any} cause
   * @returns {Array<any>} sources
   */
  #getSourcesByCause(cause) {
    if (!this.#sourcesByCause.has(cause)) this.#sourcesByCause.set(cause, new Array());
    return this.#sourcesByCause.get(cause);
  }

  /**
   * @param {any} source
   * @returns {Set<any>} causes
   */
  #getCausesBySource(source) {
    if (!this.#causesBySource.has(source)) this.#causesBySource.set(source, new Set());
    return this.#causesBySource.get(source);
  }

  /**
   * Adds a node-cause relationship
   *
   * @param {any} cause
   * @param {any} source
   * @returns {this} This dependency graph
   */
  #addNodeCause(source, cause) {
    this.#getSourcesByCause(cause).push(source);
    this.#getCausesBySource(source).add(cause);

    return this;
  }

  /**
   * Adds a dependency relationship
   *
   * @param {any} source Source node
   * @param {any} dependent Dependent node
   * @param {any} cause Cause of this source node
   * @returns {this} This dependency graph
   */
  addDependency(source, dependent, cause) {
    this.#getDependentsBySource(source).add(dependent);

    this.#addNodeCause(source, cause);

    return this;
  }

  /**
   * Removes dependencies by cause.
   *
   * If no causes remain for the dependency source, then removes dependency,
   * otherwise removes the cause from the dependency source only, and **THE
   * DEPENDENCY REMAINS IN THE GRAPH**.
   *
   * The only exposed way to remove dependencies. Cleans up memory/unused
   * objects.
   *
   * @param {any} cause
   * @returns {this} This dependency graph
   */
  removeDependenciesByCause(cause) {
    const sources = this.#getSourcesByCause(cause);

    for (const source of sources) {
      const sourceCauses = this.#getCausesBySource(source);
      sourceCauses.delete(cause);

      if (sourceCauses.size === 0) {
        // Remove dependency
        this.#dependentsBySource.delete(source);

        // cleanup
        this.#causesBySource.delete(source);
      }
    }

    // cleanup
    this.#sourcesByCause.delete(cause);

    return this;
  }

  /**
   * Get dependency (sub)tree recursively using root source
   *
   * @param {any} source
   * @param {Set<any>} visited Prevents recursion limit
   * @returns {any[]} All dependents
   */
  recursiveGetDependentsBySource(source, visited = new Set()) {
    if (visited.has(source)) throw new Error(`Cycle found on ${source}`);

    const dependentsBySource = this.#dependentsBySource;

    if (!dependentsBySource.has(source)) return [];

    return Array.from(dependentsBySource.get(source)).flatMap((dependent) => [
      dependent,
      ...this.recursiveGetDependentsBySource(dependent, new Set(visited.add(source))),
    ]);
  }
}
