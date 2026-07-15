import { DataPoint } from "./types.js";

class IsolationTreeNode {
  left: IsolationTreeNode | null = null;
  right: IsolationTreeNode | null = null;
  splitFeature: string = "";
  splitValue: number = 0;
  size: number = 0;
}

class IsolationTree {
  root: IsolationTreeNode | null = null;

  constructor(data: DataPoint[], maxDepth: number) {
    this.root = this.build(data, 0, maxDepth);
  }

  private build(data: DataPoint[], depth: number, maxDepth: number): IsolationTreeNode | null {
    if (data.length === 0) return null;

    const node = new IsolationTreeNode();
    node.size = data.length;

    if (depth >= maxDepth || data.length <= 1) {
      return node;
    }

    const features: Array<keyof DataPoint> = [
      'ipDistance',
      'payloadSize',
      'amount',
      'failedLogins'
    ];

    // Filter out features with zero variance
    const validFeatures = features.filter((f) => {
      const vals = data.map((d) => d[f] as number);
      return Math.max(...vals) > Math.min(...vals);
    });

    if (validFeatures.length === 0) {
      return node;
    }

    // Select a random feature
    const f = validFeatures[Math.floor(Math.random() * validFeatures.length)];
    const vals = data.map((d) => d[f] as number);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const splitVal = min + Math.random() * (max - min);

    node.splitFeature = f;
    node.splitValue = splitVal;

    const leftData = data.filter((d) => (d[f] as number) < splitVal);
    const rightData = data.filter((d) => (d[f] as number) >= splitVal);

    node.left = this.build(leftData, depth + 1, maxDepth);
    node.right = this.build(rightData, depth + 1, maxDepth);

    return node;
  }

  pathLength(point: DataPoint, node: IsolationTreeNode | null, depth: number): number {
    if (!node) return 0;
    if (!node.left && !node.right) {
      return depth + this.c(node.size);
    }
    const f = node.splitFeature as keyof DataPoint;
    const val = point[f];
    const numVal = typeof val === 'boolean' ? (val ? 1 : 0) : (val as number);
    
    if (numVal < node.splitValue) {
      return this.pathLength(point, node.left, depth + 1);
    } else {
      return this.pathLength(point, node.right, depth + 1);
    }
  }

  private c(n: number): number {
    if (n <= 1) return 0;
    if (n === 2) return 1;
    const EulerConstant = 0.5772156649;
    return 2 * (Math.log(n - 1) + EulerConstant) - (2 * (n - 1) / n);
  }
}

export class IsolationForest {
  trees: IsolationTree[] = [];
  numTrees: number;
  maxSamples: number;

  constructor(numTrees = 100, maxSamples = 256) {
    this.numTrees = numTrees;
    this.maxSamples = maxSamples;
  }

  fit(data: DataPoint[]) {
    this.trees = [];
    const maxDepth = Math.ceil(Math.log2(Math.max(this.maxSamples, 2)));
    for (let i = 0; i < this.numTrees; i++) {
      // Subsample data
      const subsample: DataPoint[] = [];
      const sampleSize = Math.min(this.maxSamples, data.length);
      const indices = new Set<number>();
      while (indices.size < sampleSize) {
        indices.add(Math.floor(Math.random() * data.length));
      }
      indices.forEach((idx) => subsample.push(data[idx]));

      this.trees.push(new IsolationTree(subsample, maxDepth));
    }
  }

  score(point: DataPoint, totalN: number): number {
    if (this.trees.length === 0) return 0.5;
    let sumPathLength = 0;
    for (const tree of this.trees) {
      sumPathLength += tree.pathLength(point, tree.root, 0);
    }
    const avgPathLength = sumPathLength / this.trees.length;
    const cN = this.c(Math.min(this.maxSamples, totalN));
    if (cN === 0) return 0.5;
    return Math.pow(2, -(avgPathLength / cN));
  }

  private c(n: number): number {
    if (n <= 1) return 0;
    if (n === 2) return 1;
    const EulerConstant = 0.5772156649;
    return 2 * (Math.log(n - 1) + EulerConstant) - (2 * (n - 1) / n);
  }
}
