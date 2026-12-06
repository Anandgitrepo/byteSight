import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import Topic from '../models/Topic.js';
import Algorithm from '../models/Algorithm.js';
import LeetCodeProblem from '../models/LeetCodeProblem.js';
import VideoLecture from '../models/VideoLecture.js';
import User from '../models/User.js';
import { formatDateKey } from '../utils/streakHelper.js';

dotenv.config();

const topicsData = [
  {
    name: 'Arrays',
    slug: 'arrays',
    description: 'Contiguous memory collections, two pointers, sliding windows, and prefix sums.',
    orderIndex: 1,
  },
  {
    name: 'Strings',
    slug: 'strings',
    description: 'Character sequences, frequency maps, palindromes, and substring windows.',
    orderIndex: 2,
  },
  {
    name: 'Linked Lists',
    slug: 'linked-lists',
    description: 'Pointer-linked nodes, cycle detection, in-place reversal, and merging.',
    orderIndex: 3,
  },
  {
    name: 'Stacks & Queues',
    slug: 'stacks-queues',
    description: 'LIFO & FIFO linear abstractions, monotonic stacks, and expression evaluation.',
    orderIndex: 4,
  },
  {
    name: 'Trees',
    slug: 'trees',
    description: 'Hierarchical structures, BST properties, DFS traversals, and level-order BFS.',
    orderIndex: 5,
  },
  {
    name: 'Graphs',
    slug: 'graphs',
    description: 'Vertices and edges, BFS/DFS traversals, topological sort, and shortest paths.',
    orderIndex: 6,
  },
  {
    name: 'Dynamic Programming',
    slug: 'dynamic-programming',
    description: 'Optimal substructure, memoization, tabulation, and state transitions.',
    orderIndex: 7,
  },
  {
    name: 'Searching & Sorting',
    slug: 'searching-sorting',
    description: 'Divide-and-conquer sorting, binary search invariants, and order statistics.',
    orderIndex: 8,
  },
  {
    name: 'Recursion & Backtracking',
    slug: 'recursion-backtracking',
    description: 'Call stack framing, decision trees, pruning, and exhaustive search.',
    orderIndex: 9,
  },
  {
    name: 'Greedy',
    slug: 'greedy',
    description: 'Locally optimal choices that yield global optima for intervals and arrays.',
    orderIndex: 10,
  },
];

const buildAlgorithmsData = (topicMap) => [
  {
    topicId: topicMap['searching-sorting'],
    title: 'Merge Sort',
    category: 'Sorting',
    analogy:
      'Think of organizing two already-sorted stacks of exam papers into one master stack: you only ever compare the two top sheets and pick the smaller one.',
    explanation:
      'Merge Sort uses the Divide and Conquer paradigm. It recursively splits the array into two halves until each subarray contains a single element (which is trivially sorted), then merges adjacent sorted halves back together in linear time using a temporary buffer.',
    dryRun: [
      'Input array: [38, 27, 43, 3, 9]',
      'Divide into halves: [38, 27, 43] and [3, 9]',
      'Further split left: [38, 27] & [43] -> [38], [27], [43]; right: [3], [9]',
      'Merge [38] and [27] -> [27, 38]; merge with [43] -> [27, 38, 43]',
      'Merge [3] and [9] -> [3, 9]',
      'Final merge of [27, 38, 43] and [3, 9]: compare heads (3 < 27, 9 < 27) -> [3, 9, 27, 38, 43]',
    ],
    codeSnippets: {
      cpp: `void merge(vector<int>& arr, int left, int mid, int right) {
    vector<int> temp;
    int i = left, j = mid + 1;
    while (i <= mid && j <= right) {
        if (arr[i] <= arr[j]) temp.push_back(arr[i++]);
        else temp.push_back(arr[j++]);
    }
    while (i <= mid) temp.push_back(arr[i++]);
    while (j <= right) temp.push_back(arr[j++]);
    for (int k = 0; k < temp.size(); ++k) {
        arr[left + k] = temp[k];
    }
}

void mergeSort(vector<int>& arr, int left, int right) {
    if (left >= right) return;
    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);
}`,
      java: `public static void mergeSort(int[] arr, int left, int right) {
    if (left >= right) return;
    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);
}

private static void merge(int[] arr, int left, int mid, int right) {
    int[] temp = new int[right - left + 1];
    int i = left, j = mid + 1, k = 0;
    while (i <= mid && j <= right) {
        temp[k++] = (arr[i] <= arr[j]) ? arr[i++] : arr[j++];
    }
    while (i <= mid) temp[k++] = arr[i++];
    while (j <= right) temp[k++] = arr[j++];
    System.arraycopy(temp, 0, arr, left, temp.length);
}`,
      js: `function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  return merge(left, right);
}

function merge(left, right) {
  const result = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]);
    else result.push(right[j++]);
  }
  return result.concat(left.slice(i)).concat(right.slice(j));
}`,
    },
    complexity: {
      timeBest: 'O(n log n)',
      timeAvg: 'O(n log n)',
      timeWorst: 'O(n log n)',
      space: 'O(n)',
    },
  },
  {
    topicId: topicMap['searching-sorting'],
    title: 'Quick Sort',
    category: 'Sorting',
    analogy:
      'Imagine sorting a shelf of books by picking one reference book (the pivot), putting every shorter book to its left and every taller book to its right, then repeating on both sides.',
    explanation:
      'Quick Sort selects a pivot element and partitions the array in-place so elements smaller than the pivot sit on the left and larger elements sit on the right. Once partitioned, the pivot is in its final sorted position and the algorithm recursively sorts the left and right subarrays.',
    dryRun: [
      'Input: [10, 7, 8, 9, 1, 5], choose pivot = 5 (last element)',
      'Scan elements: 1 < 5 so swap 10 and 1 -> [1, 7, 8, 9, 10, 5]',
      'Place pivot 5 after smaller elements -> [1, 5, 8, 9, 10, 7] (pivot index = 1)',
      'Left subarray [1] has size 1 (already sorted)',
      'Right subarray [8, 9, 10, 7] with pivot = 7 -> pivot lands at index 2: [1, 5, 7, 9, 10, 8]',
      'Sort [9, 10, 8] with pivot = 8 -> [1, 5, 7, 8, 10, 9] -> final: [1, 5, 7, 8, 9, 10]',
    ],
    codeSnippets: {
      cpp: `int partition(vector<int>& arr, int low, int high) {
    int pivot = arr[high];
    int i = low - 1;
    for (int j = low; j < high; ++j) {
        if (arr[j] <= pivot) {
            swap(arr[++i], arr[j]);
        }
    }
    swap(arr[i + 1], arr[high]);
    return i + 1;
}

void quickSort(vector<int>& arr, int low, int high) {
    if (low >= high) return;
    int p = partition(arr, low, high);
    quickSort(arr, low, p - 1);
    quickSort(arr, p + 1, high);
}`,
      java: `public static void quickSort(int[] arr, int low, int high) {
    if (low >= high) return;
    int p = partition(arr, low, high);
    quickSort(arr, low, p - 1);
    quickSort(arr, p + 1, high);
}

private static int partition(int[] arr, int low, int high) {
    int pivot = arr[high], i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            int tmp = arr[++i];
            arr[i] = arr[j];
            arr[j] = tmp;
        }
    }
    int tmp = arr[i + 1];
    arr[i + 1] = arr[high];
    arr[high] = tmp;
    return i + 1;
}`,
      js: `function quickSort(arr, low = 0, high = arr.length - 1) {
  if (low >= high) return arr;
  const pivotIdx = partition(arr, low, high);
  quickSort(arr, low, pivotIdx - 1);
  quickSort(arr, pivotIdx + 1, high);
  return arr;
}

function partition(arr, low, high) {
  const pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (arr[j] <= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}`,
    },
    complexity: {
      timeBest: 'O(n log n)',
      timeAvg: 'O(n log n)',
      timeWorst: 'O(n^2)',
      space: 'O(log n)',
    },
  },
  {
    topicId: topicMap['searching-sorting'],
    title: 'Binary Search',
    category: 'Searching',
    analogy:
      'Like looking up a word in a physical dictionary: you open straight to the middle, see if your word comes before or after, and immediately discard half the book.',
    explanation:
      'Binary Search locates a target value in a sorted array by maintaining a search window [left, right]. On each iteration, it checks the middle element; if it matches, return the index. Otherwise, discard the half that cannot contain the target, halving the search space each step.',
    dryRun: [
      'Sorted Array: [2, 5, 8, 12, 16, 23, 38, 56], Target = 23',
      'Step 1: left = 0, right = 7 -> mid = 3, arr[3] = 12 < 23 -> move left = 4',
      'Step 2: left = 4, right = 7 -> mid = 5, arr[5] = 23 == 23 -> Target found at index 5!',
    ],
    codeSnippets: {
      cpp: `int binarySearch(const vector<int>& nums, int target) {
    int left = 0, right = (int)nums.size() - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
      java: `public static int binarySearch(int[] nums, int target) {
    int left = 0, right = nums.length - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
      js: `function binarySearch(nums, target) {
  let left = 0, right = nums.length - 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`,
    },
    complexity: {
      timeBest: 'O(1)',
      timeAvg: 'O(log n)',
      timeWorst: 'O(log n)',
      space: 'O(1)',
    },
  },
  {
    topicId: topicMap['searching-sorting'],
    title: 'Binary Search on Answer',
    category: 'Searching',
    analogy:
      'Suppose you want to find the minimum eating speed to finish bananas before guards return. If speed K works, any speed faster than K also works—so you can binary search the answer space.',
    explanation:
      'Instead of searching inside an input array, Binary Search on Answer searches over a monotonic range of possible answers [low, high]. A helper predicate feasible(mid) tests whether mid satisfies the problem constraint, allowing us to find the exact minimum or maximum valid value.',
    dryRun: [
      'Problem: Minimum capacity to ship packages [1,2,3,4,5] in 2 days.',
      'Search bounds: low = max(weights) = 5, high = sum(weights) = 15.',
      'Step 1: mid = 10 -> Day 1: [1,2,3,4]=10, Day 2: [5]=5 -> feasible in 2 days! Try smaller: high = 10.',
      'Step 2: mid = 7 -> Day 1: [1,2,3]=6, Day 2: [4]=4, Day 3: [5]=5 -> needs 3 days (not feasible). low = 8.',
      'Step 3: mid = 9 -> Day 1: [1,2,3]=6, Day 2: [4,5]=9 -> feasible in 2 days! high = 9.',
      'Step 4: mid = 8 -> [1,2,3]=6, [4]=4, [5]=5 -> 3 days (fail). low = 9 -> loop ends, Answer = 9.',
    ],
    codeSnippets: {
      cpp: `bool canShip(const vector<int>& weights, int days, int cap) {
    int usedDays = 1, load = 0;
    for (int w : weights) {
        if (load + w > cap) {
            usedDays++;
            load = 0;
        }
        load += w;
    }
    return usedDays <= days;
}

int shipWithinDays(vector<int>& weights, int days) {
    int low = *max_element(weights.begin(), weights.end());
    int high = accumulate(weights.begin(), weights.end(), 0);
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (canShip(weights, days, mid)) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
      java: `public int shipWithinDays(int[] weights, int days) {
    int low = 0, high = 0;
    for (int w : weights) {
        low = Math.max(low, w);
        high += w;
    }
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (canShip(weights, days, mid)) high = mid;
        else low = mid + 1;
    }
    return low;
}

private boolean canShip(int[] weights, int days, int cap) {
    int usedDays = 1, load = 0;
    for (int w : weights) {
        if (load + w > cap) { usedDays++; load = 0; }
        load += w;
    }
    return usedDays <= days;
}`,
      js: `function shipWithinDays(weights, days) {
  let low = Math.max(...weights);
  let high = weights.reduce((a, b) => a + b, 0);

  const canShip = (cap) => {
    let usedDays = 1, load = 0;
    for (const w of weights) {
      if (load + w > cap) {
        usedDays++;
        load = 0;
      }
      load += w;
    }
    return usedDays <= days;
  };

  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (canShip(mid)) high = mid;
    else low = mid + 1;
  }
  return low;
}`,
    },
    complexity: {
      timeBest: 'O(n)',
      timeAvg: 'O(n log S)',
      timeWorst: 'O(n log S)',
      space: 'O(1)',
    },
  },
  {
    topicId: topicMap['recursion-backtracking'],
    title: 'Subsets (Power Set Backtracking)',
    category: 'Recursion',
    analogy:
      'Packing a suitcase: for every item on your bed, you branch into two futures—either pack it into the bag or leave it behind.',
    explanation:
      'Backtracking explores all 2^n subsets via a binary decision tree. At index i, we choose to include nums[i] and recurse to i + 1, then undo (pop) that choice before exploring the branch where nums[i] is excluded.',
    dryRun: [
      'Input: [1, 2]',
      'Start at idx=0, path=[]: record []',
      'Include 1 -> path=[1], idx=1: record [1]',
      'Include 2 -> path=[1, 2], idx=2: record [1, 2], backtrack (pop 2)',
      'Backtrack (pop 1) -> path=[], explore idx=1 without 1',
      'Include 2 -> path=[2], idx=2: record [2] -> Result: [[], [1], [1,2], [2]]',
    ],
    codeSnippets: {
      cpp: `void dfs(int idx, vector<int>& nums, vector<int>& path, vector<vector<int>>& res) {
    res.push_back(path);
    for (int i = idx; i < nums.size(); ++i) {
        path.push_back(nums[i]);
        dfs(i + 1, nums, path, res);
        path.pop_back();
    }
}

vector<vector<int>> subsets(vector<int>& nums) {
    vector<vector<int>> res;
    vector<int> path;
    dfs(0, nums, path, res);
    return res;
}`,
      java: `public List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> res = new ArrayList<>();
    dfs(0, nums, new ArrayList<>(), res);
    return res;
}

private void dfs(int idx, int[] nums, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));
    for (int i = idx; i < nums.length; i++) {
        path.add(nums[i]);
        dfs(i + 1, nums, path, res);
        path.remove(path.size() - 1);
    }
}`,
      js: `function subsets(nums) {
  const res = [];
  const path = [];

  function dfs(idx) {
    res.push([...path]);
    for (let i = idx; i < nums.length; i++) {
      path.push(nums[i]);
      dfs(i + 1);
      path.pop();
    }
  }

  dfs(0);
  return res;
}`,
    },
    complexity: {
      timeBest: 'O(n * 2^n)',
      timeAvg: 'O(n * 2^n)',
      timeWorst: 'O(n * 2^n)',
      space: 'O(n)',
    },
  },
  {
    topicId: topicMap['recursion-backtracking'],
    title: 'Permutations Generation',
    category: 'Recursion',
    analogy:
      'Seating 3 guests in 3 chairs: pick any guest for chair 1, any remaining guest for chair 2, and the last guest for chair 3, then swap seats to list every arrangement.',
    explanation:
      'To generate all n! permutations of distinct elements, fix one element at position start by swapping it with each index i >= start, recurse for start + 1, and swap back (backtrack) to restore the original order.',
    dryRun: [
      'Input: [1, 2, 3], start = 0',
      'Swap(0, 0) -> [1, 2, 3]; recurse start = 1',
      'At start=1: Swap(1,1) -> [1,2,3] (emit [1,2,3]); Swap(1,2) -> [1,3,2] (emit [1,3,2])',
      'Backtrack to start=0, Swap(0, 1) -> [2, 1, 3]; emit [2,1,3] and [2,3,1]',
      'Backtrack to start=0, Swap(0, 2) -> [3, 2, 1]; emit [3,2,1] and [3,1,2]',
    ],
    codeSnippets: {
      cpp: `void backtrack(int start, vector<int>& nums, vector<vector<int>>& res) {
    if (start == nums.size()) {
        res.push_back(nums);
        return;
    }
    for (int i = start; i < nums.size(); ++i) {
        swap(nums[start], nums[i]);
        backtrack(start + 1, nums, res);
        swap(nums[start], nums[i]);
    }
}

vector<vector<int>> permute(vector<int>& nums) {
    vector<vector<int>> res;
    backtrack(0, nums, res);
    return res;
}`,
      java: `public List<List<Integer>> permute(int[] nums) {
    List<List<Integer>> res = new ArrayList<>();
    backtrack(0, nums, res);
    return res;
}

private void backtrack(int start, int[] nums, List<List<Integer>> res) {
    if (start == nums.length) {
        List<Integer> perm = new ArrayList<>();
        for (int n : nums) perm.add(n);
        res.add(perm);
        return;
    }
    for (int i = start; i < nums.length; i++) {
        swap(nums, start, i);
        backtrack(start + 1, nums, res);
        swap(nums, start, i);
    }
}`,
      js: `function permute(nums) {
  const res = [];
  function backtrack(start) {
    if (start === nums.length) {
      res.push([...nums]);
      return;
    }
    for (let i = start; i < nums.length; i++) {
      [nums[start], nums[i]] = [nums[i], nums[start]];
      backtrack(start + 1);
      [nums[start], nums[i]] = [nums[i], nums[start]];
    }
  }
  backtrack(0);
  return res;
}`,
    },
    complexity: {
      timeBest: 'O(n * n!)',
      timeAvg: 'O(n * n!)',
      timeWorst: 'O(n * n!)',
      space: 'O(n)',
    },
  },
  {
    topicId: topicMap['dynamic-programming'],
    title: '0/1 Knapsack',
    category: 'Dynamic Programming',
    analogy:
      'You are packing a hiking backpack with a strict weight limit. Each item can either be taken whole (1) or left behind (0) to maximize total utility.',
    explanation:
      'Define dp[w] as the maximum value achievable with knapsack capacity w. For each item (weight, value), iterate capacity backwards from W down to weight so each item is considered at most once: dp[w] = max(dp[w], value + dp[w - weight]).',
    dryRun: [
      'Weights = [1, 3, 4], Values = [15, 20, 30], Capacity W = 4',
      'Init dp = [0, 0, 0, 0, 0]',
      'Item 1 (w=1, v=15): dp becomes [0, 15, 15, 15, 15]',
      'Item 2 (w=3, v=20): dp[4] = max(15, 20 + dp[1]) = 35; dp[3] = max(15, 20) = 20 -> [0, 15, 15, 20, 35]',
      'Item 3 (w=4, v=30): dp[4] = max(35, 30 + dp[0]) = 35 -> Max value = 35',
    ],
    codeSnippets: {
      cpp: `int knapsack(int W, const vector<int>& wt, const vector<int>& val) {
    vector<int> dp(W + 1, 0);
    for (int i = 0; i < wt.size(); ++i) {
        for (int w = W; w >= wt[i]; --w) {
            dp[w] = max(dp[w], val[i] + dp[w - wt[i]]);
        }
    }
    return dp[W];
}`,
      java: `public static int knapsack(int W, int[] wt, int[] val) {
    int[] dp = new int[W + 1];
    for (int i = 0; i < wt.length; i++) {
        for (int w = W; w >= wt[i]; w--) {
            dp[w] = Math.max(dp[w], val[i] + dp[w - wt[i]]);
        }
    }
    return dp[W];
}`,
      js: `function knapsack(W, wt, val) {
  const dp = new Array(W + 1).fill(0);
  for (let i = 0; i < wt.length; i++) {
    for (let w = W; w >= wt[i]; w--) {
      dp[w] = Math.max(dp[w], val[i] + dp[w - wt[i]]);
    }
  }
  return dp[W];
}`,
    },
    complexity: {
      timeBest: 'O(n * W)',
      timeAvg: 'O(n * W)',
      timeWorst: 'O(n * W)',
      space: 'O(W)',
    },
  },
  {
    topicId: topicMap['dynamic-programming'],
    title: 'Longest Common Subsequence (LCS)',
    category: 'Dynamic Programming',
    analogy:
      'Comparing two DNA strands or file versions (like git diff): find the longest sequence of characters that appear in the same relative order in both strings.',
    explanation:
      'Use a 2D DP table where dp[i][j] stores the LCS length of prefixes text1[0..i-1] and text2[0..j-1]. If characters match, extend the diagonal: 1 + dp[i-1][j-1]. Otherwise, take the maximum of skipping either character: max(dp[i-1][j], dp[i][j-1]).',
    dryRun: [
      'text1 = "abcde", text2 = "ace"',
      'i=1 ("a"), j=1 ("a"): match -> dp[1][1] = 1',
      'i=2 ("b"), j=2 ("c"): mismatch -> dp[2][2] = max(dp[1][2], dp[2][1]) = 1',
      'i=3 ("c"), j=2 ("c"): match -> dp[3][2] = 1 + dp[2][1] = 2',
      'i=5 ("e"), j=3 ("e"): match -> dp[5][3] = 1 + dp[4][2] = 3 ("ace")',
    ],
    codeSnippets: {
      cpp: `int longestCommonSubsequence(string text1, string text2) {
    int m = text1.size(), n = text2.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 1; i <= m; ++i) {
        for (int j = 1; j <= n; ++j) {
            if (text1[i - 1] == text2[j - 1])
                dp[i][j] = 1 + dp[i - 1][j - 1];
            else
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
    return dp[m][n];
}`,
      java: `public int longestCommonSubsequence(String text1, String text2) {
    int m = text1.length(), n = text2.length();
    int[][] dp = new int[m + 1][n + 1];
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (text1.charAt(i - 1) == text2.charAt(j - 1))
                dp[i][j] = 1 + dp[i - 1][j - 1];
            else
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
    return dp[m][n];
}`,
      js: `function longestCommonSubsequence(text1, text2) {
  const m = text1.length, n = text2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i - 1] === text2[j - 1]) {
        dp[i][j] = 1 + dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  return dp[m][n];
}`,
    },
    complexity: {
      timeBest: 'O(m * n)',
      timeAvg: 'O(m * n)',
      timeWorst: 'O(m * n)',
      space: 'O(m * n)',
    },
  },
  {
    topicId: topicMap['greedy'],
    title: 'Activity Selection (Interval Scheduling)',
    category: 'Greedy',
    analogy:
      'You want to attend as many meetings in one conference room as possible. Always pick the meeting that finishes earliest so the room frees up soonest for the next one.',
    explanation:
      'Sort all intervals by their end time in ascending order. Select the first interval, then iterate through the rest: whenever an interval starts on or after the last selected interval ends, select it and update the current end boundary.',
    dryRun: [
      'Intervals: [1, 4], [3, 5], [0, 6], [5, 7], [8, 9]',
      'Sorted by end time: [1, 4], [3, 5], [0, 6], [5, 7], [8, 9]',
      'Pick [1, 4] -> count = 1, lastEnd = 4',
      'Skip [3, 5] (3 < 4), Skip [0, 6] (0 < 4)',
      'Pick [5, 7] (5 >= 4) -> count = 2, lastEnd = 7',
      'Pick [8, 9] (8 >= 7) -> count = 3. Max non-overlapping intervals = 3.',
    ],
    codeSnippets: {
      cpp: `int maxNonOverlapping(vector<pair<int, int>>& intervals) {
    if (intervals.empty()) return 0;
    sort(intervals.begin(), intervals.end(), [](auto& a, auto& b) {
        return a.second < b.second;
    });
    int count = 1, lastEnd = intervals[0].second;
    for (int i = 1; i < intervals.size(); ++i) {
        if (intervals[i].first >= lastEnd) {
            count++;
            lastEnd = intervals[i].second;
        }
    }
    return count;
}`,
      java: `public static int maxNonOverlapping(int[][] intervals) {
    if (intervals.length == 0) return 0;
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[1], b[1]));
    int count = 1, lastEnd = intervals[0][1];
    for (int i = 1; i < intervals.length; i++) {
        if (intervals[i][0] >= lastEnd) {
            count++;
            lastEnd = intervals[i][1];
        }
    }
    return count;
}`,
      js: `function maxNonOverlapping(intervals) {
  if (!intervals.length) return 0;
  intervals.sort((a, b) => a[1] - b[1]);
  let count = 1;
  let lastEnd = intervals[0][1];
  for (let i = 1; i < intervals.length; i++) {
    if (intervals[i][0] >= lastEnd) {
      count++;
      lastEnd = intervals[i][1];
    }
  }
  return count;
}`,
    },
    complexity: {
      timeBest: 'O(n log n)',
      timeAvg: 'O(n log n)',
      timeWorst: 'O(n log n)',
      space: 'O(1)',
    },
  },
  {
    topicId: topicMap['greedy'],
    title: "Kadane's Algorithm (Maximum Subarray)",
    category: 'Greedy',
    analogy:
      'Think of walking along a road picking up coins and paying tolls: if your running purse drops below zero, throw away the past debt and start fresh at the next mile.',
    explanation:
      'Kadane’s Algorithm finds the contiguous subarray with the largest sum in one linear pass. At each element x, decide whether to extend the current subarray (currentSum + x) or start a brand new subarray at x, while tracking the global maximum.',
    dryRun: [
      'Input: [-2, 1, -3, 4, -1, 2, 1, -5, 4]',
      'Start: curr = -2, best = -2',
      'x = 1: max(1, -2+1) = 1 -> best = 1',
      'x = -3: max(-3, 1-3) = -2 -> best = 1',
      'x = 4: max(4, -2+4) = 4 -> best = 4',
      'x = -1, 2, 1 -> curr goes 3 -> 5 -> 6 -> best = 6 (subarray [4, -1, 2, 1])',
    ],
    codeSnippets: {
      cpp: `int maxSubArray(const vector<int>& nums) {
    int curr = nums[0], best = nums[0];
    for (int i = 1; i < nums.size(); ++i) {
        curr = max(nums[i], curr + nums[i]);
        best = max(best, curr);
    }
    return best;
}`,
      java: `public static int maxSubArray(int[] nums) {
    int curr = nums[0], best = nums[0];
    for (int i = 1; i < nums.length; i++) {
        curr = Math.max(nums[i], curr + nums[i]);
        best = Math.max(best, curr);
    }
    return best;
}`,
      js: `function maxSubArray(nums) {
  let curr = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    best = Math.max(best, curr);
  }
  return best;
}`,
    },
    complexity: {
      timeBest: 'O(n)',
      timeAvg: 'O(n)',
      timeWorst: 'O(n)',
      space: 'O(1)',
    },
  },
  {
    topicId: topicMap['graphs'],
    title: 'Breadth-First Search (BFS)',
    category: 'Graph Algorithms',
    analogy:
      'Dropping a pebble into a still pond: ripples expand outward ring by ring, visiting every neighbor 1 hop away before anyone 2 hops away.',
    explanation:
      'BFS explores a graph level by level using a FIFO Queue and a visited set. Starting from a source vertex, it marks it visited, enqueues it, and repeatedly dequeues a node to visit and enqueue all its unvisited neighbors. On unweighted graphs, the first time a node is reached is guaranteed to be via the shortest path.',
    dryRun: [
      'Adjacency: 0:[1,2], 1:[0,3], 2:[0,4], 3:[1], 4:[2], Start = 0',
      'Queue = [0], Visited = {0}',
      'Dequeue 0 -> visit neighbors 1, 2 -> Queue = [1, 2], Order = [0]',
      'Dequeue 1 -> visit neighbor 3 -> Queue = [2, 3], Order = [0, 1]',
      'Dequeue 2 -> visit neighbor 4 -> Queue = [3, 4], Order = [0, 1, 2]',
      'Dequeue 3, then 4 -> Final BFS traversal: [0, 1, 2, 3, 4]',
    ],
    codeSnippets: {
      cpp: `vector<int> bfs(int start, const vector<vector<int>>& adj) {
    vector<int> order;
    vector<bool> visited(adj.size(), false);
    queue<int> q;
    visited[start] = true;
    q.push(start);
    while (!q.empty()) {
        int node = q.front(); q.pop();
        order.push_back(node);
        for (int nbr : adj[node]) {
            if (!visited[nbr]) {
                visited[nbr] = true;
                q.push(nbr);
            }
        }
    }
    return order;
}`,
      java: `public static List<Integer> bfs(int start, List<List<Integer>> adj) {
    List<Integer> order = new ArrayList<>();
    boolean[] visited = new boolean[adj.size()];
    Queue<Integer> q = new LinkedList<>();
    visited[start] = true;
    q.offer(start);
    while (!q.isEmpty()) {
        int node = q.poll();
        order.add(node);
        for (int nbr : adj.get(node)) {
            if (!visited[nbr]) {
                visited[nbr] = true;
                q.offer(nbr);
            }
        }
    }
    return order;
}`,
      js: `function bfs(start, adj) {
  const order = [];
  const visited = new Set([start]);
  const queue = [start];
  while (queue.length > 0) {
    const node = queue.shift();
    order.push(node);
    for (const nbr of adj[node]) {
      if (!visited.has(nbr)) {
        visited.add(nbr);
        queue.push(nbr);
      }
    }
  }
  return order;
}`,
    },
    complexity: {
      timeBest: 'O(V + E)',
      timeAvg: 'O(V + E)',
      timeWorst: 'O(V + E)',
      space: 'O(V)',
    },
  },
  {
    topicId: topicMap['graphs'],
    title: "Dijkstra's Shortest Path",
    category: 'Graph Algorithms',
    analogy:
      'GPS navigation on roads with different travel times: always expand the unvisited intersection with the smallest cumulative travel time so far and relax outgoing roads.',
    explanation:
      "Dijkstra's Algorithm computes single-source shortest paths on graphs with non-negative edge weights. It maintains a Min-Heap (priority queue) of (distance, node) pairs, greedily finalizing the closest unvisited vertex and relaxing edges to its neighbors whenever a shorter path is found.",
    dryRun: [
      'Edges: 0->1 (4), 0->2 (1), 2->1 (2), 1->3 (1), 2->3 (5), Source = 0',
      'Init dist = [0, INF, INF, INF], PQ = [(0, 0)]',
      'Pop (0, 0): relax 1 (dist=4), relax 2 (dist=1) -> PQ = [(1,2), (4,1)]',
      'Pop (1, 2): relax 1 via 2 (1+2=3 < 4!), relax 3 (1+5=6) -> dist = [0, 3, 1, 6]',
      'Pop (3, 1): relax 3 via 1 (3+1=4 < 6!) -> dist = [0, 3, 1, 4]',
      'Pop (4, 3): done. Shortest distances from 0: [0, 3, 1, 4]',
    ],
    codeSnippets: {
      cpp: `vector<int> dijkstra(int V, int src, const vector<vector<pair<int, int>>>& adj) {
    vector<int> dist(V, INT_MAX);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
    dist[src] = 0;
    pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}`,
      java: `public static int[] dijkstra(int V, int src, List<List<int[]>> adj) {
    int[] dist = new int[V];
    Arrays.fill(dist, Integer.MAX_VALUE);
    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
    dist[src] = 0;
    pq.offer(new int[]{0, src});
    while (!pq.isEmpty()) {
        int[] top = pq.poll();
        int d = top[0], u = top[1];
        if (d > dist[u]) continue;
        for (int[] edge : adj.get(u)) {
            int v = edge[0], w = edge[1];
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.offer(new int[]{dist[v], v});
            }
        }
    }
    return dist;
}`,
      js: `function dijkstra(V, src, adj) {
  const dist = new Array(V).fill(Infinity);
  dist[src] = 0;
  const pq = [[0, src]];
  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift();
    if (d > dist[u]) continue;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        pq.push([dist[v], v]);
      }
    }
  }
  return dist;
}`,
    },
    complexity: {
      timeBest: 'O((V + E) log V)',
      timeAvg: 'O((V + E) log V)',
      timeWorst: 'O((V + E) log V)',
      space: 'O(V + E)',
    },
  },
  {
    topicId: topicMap['recursion-backtracking'],
    title: 'Tower of Hanoi',
    category: 'Recursion',
    analogy:
      'Imagine moving a stack of differently sized plates from Peg A to Peg C using Peg B as a spare table: you can only move one plate at a time and never place a bigger plate on top of a smaller one.',
    explanation:
      'To move n disks from Source to Destination using Auxiliary peg: first recursively move the top n-1 disks from Source to Auxiliary, then move the largest nth disk directly from Source to Destination, and finally recursively move the n-1 disks from Auxiliary to Destination.',
    dryRun: [
      'Input: n = 3 disks, pegs: A (Source), B (Auxiliary), C (Destination)',
      'Move top 2 disks A -> B (using C): Move disk 1 A->C, Move disk 2 A->B, Move disk 1 C->B',
      'Move largest disk 3 directly: A -> C',
      'Move 2 disks B -> C (using A): Move disk 1 B->A, Move disk 2 B->C, Move disk 1 A->C',
      'Total moves = 2^3 - 1 = 7 moves. All disks stacked in order on peg C!',
    ],
    codeSnippets: {
      cpp: `void towerOfHanoi(int n, char src, char aux, char dest, vector<string>& moves) {
    if (n == 0) return;
    towerOfHanoi(n - 1, src, dest, aux, moves);
    moves.push_back(string("Move disk ") + to_string(n) + " from " + src + " -> " + dest);
    towerOfHanoi(n - 1, aux, src, dest, moves);
}`,
      java: `public static void towerOfHanoi(int n, char src, char aux, char dest, List<String> moves) {
    if (n == 0) return;
    towerOfHanoi(n - 1, src, dest, aux, moves);
    moves.add("Move disk " + n + " from " + src + " -> " + dest);
    towerOfHanoi(n - 1, aux, src, dest, moves);
}`,
      js: `function towerOfHanoi(n, src = 'A', aux = 'B', dest = 'C', moves = []) {
  if (n === 0) return moves;
  towerOfHanoi(n - 1, src, dest, aux, moves);
  moves.push(\`Move disk \${n} from \${src} -> \${dest}\`);
  towerOfHanoi(n - 1, aux, src, dest, moves);
  return moves;
}`,
    },
    complexity: {
      timeBest: 'O(2^n)',
      timeAvg: 'O(2^n)',
      timeWorst: 'O(2^n)',
      space: 'O(n)',
    },
  },
  {
    topicId: topicMap['recursion-backtracking'],
    title: 'N-Queens (Backtracking)',
    category: 'Recursion',
    analogy:
      'Placing N chess queens on an N×N board so none can attack each other horizontally, vertically, or diagonally—trying column by column and undoing placements whenever you hit a dead end.',
    explanation:
      'Place one queen per row. Track occupied columns, main diagonals (row - col), and anti-diagonals (row + col) in O(1) lookup sets. If a cell is safe, place the queen and recurse to row + 1; otherwise backtrack by removing the queen.',
    dryRun: [
      'Board N = 4, start at row = 0',
      'Try (0, 0) -> row 1 only safe at (1, 2) or (1, 3); try (1, 2) -> row 2 has NO safe column -> backtrack!',
      'Try (0, 1) -> col=1, diag=-1, anti=1',
      'Row 1: place at (1, 3); Row 2: place at (2, 0); Row 3: place at (3, 2)',
      'Valid 4-Queens solution found: columns [1, 3, 0, 2]!',
    ],
    codeSnippets: {
      cpp: `void solve(int r, int n, vector<int>& cols, vector<int>& d1, vector<int>& d2,
           vector<string>& board, vector<vector<string>>& res) {
    if (r == n) { res.push_back(board); return; }
    for (int c = 0; c < n; ++c) {
        if (cols[c] || d1[r - c + n] || d2[r + c]) continue;
        cols[c] = d1[r - c + n] = d2[r + c] = 1;
        board[r][c] = 'Q';
        solve(r + 1, n, cols, d1, d2, board, res);
        board[r][c] = '.';
        cols[c] = d1[r - c + n] = d2[r + c] = 0;
    }
}`,
      java: `private void solve(int r, int n, boolean[] cols, boolean[] d1, boolean[] d2,
                   char[][] board, List<List<String>> res) {
    if (r == n) {
        List<String> sol = new ArrayList<>();
        for (char[] row : board) sol.add(new String(row));
        res.add(sol);
        return;
    }
    for (int c = 0; c < n; c++) {
        if (cols[c] || d1[r - c + n] || d2[r + c]) continue;
        cols[c] = d1[r - c + n] = d2[r + c] = true;
        board[r][c] = 'Q';
        solve(r + 1, n, cols, d1, d2, board, res);
        board[r][c] = '.';
        cols[c] = d1[r - c + n] = d2[r + c] = false;
    }
}`,
      js: `function solveNQueens(n) {
  const res = [];
  const cols = new Set(), d1 = new Set(), d2 = new Set();
  const board = Array.from({ length: n }, () => '.'.repeat(n).split(''));

  function backtrack(r) {
    if (r === n) return res.push(board.map((row) => row.join('')));
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;
      cols.add(c); d1.add(r - c); d2.add(r + c);
      board[r][c] = 'Q';
      backtrack(r + 1);
      board[r][c] = '.';
      cols.delete(c); d1.delete(r - c); d2.delete(r + c);
    }
  }
  backtrack(0);
  return res;
}`,
    },
    complexity: {
      timeBest: 'O(n!)',
      timeAvg: 'O(n!)',
      timeWorst: 'O(n!)',
      space: 'O(n^2)',
    },
  },
  {
    topicId: topicMap['searching-sorting'],
    title: 'Heap Sort',
    category: 'Sorting',
    analogy:
      'Like running a tournament bracket where the strongest player always rises to the top: repeatedly take the champion off the podium and let the runner-ups reorganize.',
    explanation:
      'Heap Sort builds an in-place Max-Heap in O(n) time so the largest element sits at index 0. It then repeatedly swaps index 0 with the end of the unsorted region, shrinks the heap boundary by 1, and runs heapify-down.',
    dryRun: [
      'Input: [4, 10, 3, 5, 1]',
      'Build Max-Heap -> [10, 5, 3, 4, 1]',
      'Swap root 10 with last (1) -> [1, 5, 3, 4 | 10], heapify -> [5, 4, 3, 1 | 10]',
      'Swap 5 with 1 -> [1, 4, 3 | 5, 10], heapify -> [4, 1, 3 | 5, 10]',
      'Continue swaps until sorted: [1, 3, 4, 5, 10]',
    ],
    codeSnippets: {
      cpp: `void heapify(vector<int>& arr, int n, int i) {
    int largest = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && arr[l] > arr[largest]) largest = l;
    if (r < n && arr[r] > arr[largest]) largest = r;
    if (largest != i) {
        swap(arr[i], arr[largest]);
        heapify(arr, n, largest);
    }
}

void heapSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = n / 2 - 1; i >= 0; --i) heapify(arr, n, i);
    for (int i = n - 1; i > 0; --i) {
        swap(arr[0], arr[i]);
        heapify(arr, i, 0);
    }
}`,
      java: `public static void heapSort(int[] arr) {
    int n = arr.length;
    for (int i = n / 2 - 1; i >= 0; i--) heapify(arr, n, i);
    for (int i = n - 1; i > 0; i--) {
        int tmp = arr[0]; arr[0] = arr[i]; arr[i] = tmp;
        heapify(arr, i, 0);
    }
}

private static void heapify(int[] arr, int n, int i) {
    int largest = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && arr[l] > arr[largest]) largest = l;
    if (r < n && arr[r] > arr[largest]) largest = r;
    if (largest != i) {
        int tmp = arr[i]; arr[i] = arr[largest]; arr[largest] = tmp;
        heapify(arr, n, largest);
    }
}`,
      js: `function heapSort(arr) {
  const n = arr.length;
  const heapify = (size, i) => {
    let largest = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < size && arr[l] > arr[largest]) largest = l;
    if (r < size && arr[r] > arr[largest]) largest = r;
    if (largest !== i) {
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      heapify(size, largest);
    }
  };
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    heapify(i, 0);
  }
  return arr;
}`,
    },
    complexity: {
      timeBest: 'O(n log n)',
      timeAvg: 'O(n log n)',
      timeWorst: 'O(n log n)',
      space: 'O(1)',
    },
  },
  {
    topicId: topicMap['searching-sorting'],
    title: 'Insertion Sort',
    category: 'Sorting',
    analogy:
      'Sorting playing cards in your hand: you pick up one card at a time and slide it leftward past larger cards until it clicks into its proper spot.',
    explanation:
      'Insertion Sort builds a sorted prefix one element at a time. For each index i from 1 to n-1, it saves key = arr[i] and shifts larger elements in the sorted left prefix one slot right before inserting key.',
    dryRun: [
      'Input: [5, 2, 4, 6, 1]',
      'i=1 (key=2): shift 5 right -> [2, 5, 4, 6, 1]',
      'i=2 (key=4): shift 5 right -> [2, 4, 5, 6, 1]',
      'i=3 (key=6): already >= 5 -> [2, 4, 5, 6, 1]',
      'i=4 (key=1): shift 6,5,4,2 right -> [1, 2, 4, 5, 6]',
    ],
    codeSnippets: {
      cpp: `void insertionSort(vector<int>& arr) {
    for (int i = 1; i < arr.size(); ++i) {
        int key = arr[i], j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`,
      java: `public static void insertionSort(int[] arr) {
    for (int i = 1; i < arr.length; i++) {
        int key = arr[i], j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`,
      js: `function insertionSort(arr) {
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
  return arr;
}`,
    },
    complexity: {
      timeBest: 'O(n)',
      timeAvg: 'O(n^2)',
      timeWorst: 'O(n^2)',
      space: 'O(1)',
    },
  },
  {
    topicId: topicMap['searching-sorting'],
    title: 'Counting Sort',
    category: 'Sorting',
    analogy:
      'Sorting exam scores from 0 to 100 by keeping 101 tally buckets: count how many students got each score, then write the scores out in order.',
    explanation:
      'Counting Sort is a non-comparison linear-time sorting algorithm for integers in a bounded range [0..k]. It counts frequencies in an auxiliary array, computes prefix sums for stable output positions, and places elements into the sorted output.',
    dryRun: [
      'Input: [4, 2, 2, 8, 3, 3, 1], max k = 8',
      'Counts: 1:1, 2:2, 3:2, 4:1, 8:1',
      'Prefix sums give ending indices: [0, 1, 3, 5, 6, 6, 6, 6, 7]',
      'Place each element stably -> Output: [1, 2, 2, 3, 3, 4, 8]',
    ],
    codeSnippets: {
      cpp: `vector<int> countingSort(const vector<int>& arr) {
    if (arr.empty()) return {};
    int k = *max_element(arr.begin(), arr.end());
    vector<int> count(k + 1, 0), out(arr.size());
    for (int x : arr) count[x]++;
    for (int i = 1; i <= k; ++i) count[i] += count[i - 1];
    for (int i = (int)arr.size() - 1; i >= 0; --i) {
        out[--count[arr[i]]] = arr[i];
    }
    return out;
}`,
      java: `public static int[] countingSort(int[] arr) {
    if (arr.length == 0) return arr;
    int max = Arrays.stream(arr).max().getAsInt();
    int[] count = new int[max + 1];
    int[] out = new int[arr.length];
    for (int x : arr) count[x]++;
    for (int i = 1; i <= max; i++) count[i] += count[i - 1];
    for (int i = arr.length - 1; i >= 0; i--) {
        out[--count[arr[i]]] = arr[i];
    }
    return out;
}`,
      js: `function countingSort(arr) {
  if (!arr.length) return [];
  const k = Math.max(...arr);
  const count = new Array(k + 1).fill(0);
  const out = new Array(arr.length);
  for (const x of arr) count[x]++;
  for (let i = 1; i <= k; i++) count[i] += count[i - 1];
  for (let i = arr.length - 1; i >= 0; i--) {
    out[--count[arr[i]]] = arr[i];
  }
  return out;
}`,
    },
    complexity: {
      timeBest: 'O(n + k)',
      timeAvg: 'O(n + k)',
      timeWorst: 'O(n + k)',
      space: 'O(n + k)',
    },
  },
  {
    topicId: topicMap['searching-sorting'],
    title: 'Search in Rotated Sorted Array',
    category: 'Searching',
    analogy:
      'Imagine a sorted dictionary cut in half and the back half moved to the front. Whenever you open to the middle, at least one side of your bookmark is still cleanly sorted!',
    explanation:
      'Even when a sorted array is rotated at an unknown pivot, splitting at mid guarantees either [left..mid] or [mid..right] is sorted. Identify the sorted half by comparing nums[left] <= nums[mid], check if target lies inside its range, and discard the other half.',
    dryRun: [
      'Input: [4, 5, 6, 7, 0, 1, 2], Target = 0',
      'Step 1: left=0 (4), right=6 (2), mid=3 (7). Left half [4..7] is sorted, 0 not in [4..7] -> left=4',
      'Step 2: left=4 (0), right=6 (2), mid=5 (1). Left half [0..1] sorted, 0 in [0..1] -> right=4',
      'Step 3: left=4, right=4, mid=4 -> nums[4] == 0 -> Found at index 4!',
    ],
    codeSnippets: {
      cpp: `int searchRotated(const vector<int>& nums, int target) {
    int l = 0, r = (int)nums.size() - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return mid;
        if (nums[l] <= nums[mid]) {
            if (nums[l] <= target && target < nums[mid]) r = mid - 1;
            else l = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[r]) l = mid + 1;
            else r = mid - 1;
        }
    }
    return -1;
}`,
      java: `public static int searchRotated(int[] nums, int target) {
    int l = 0, r = nums.length - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return mid;
        if (nums[l] <= nums[mid]) {
            if (nums[l] <= target && target < nums[mid]) r = mid - 1;
            else l = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[r]) l = mid + 1;
            else r = mid - 1;
        }
    }
    return -1;
}`,
      js: `function searchRotated(nums, target) {
  let l = 0, r = nums.length - 1;
  while (l <= r) {
    const mid = l + Math.floor((r - l) / 2);
    if (nums[mid] === target) return mid;
    if (nums[l] <= nums[mid]) {
      if (nums[l] <= target && target < nums[mid]) r = mid - 1;
      else l = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[r]) l = mid + 1;
      else r = mid - 1;
    }
  }
  return -1;
}`,
    },
    complexity: {
      timeBest: 'O(1)',
      timeAvg: 'O(log n)',
      timeWorst: 'O(log n)',
      space: 'O(1)',
    },
  },
  {
    topicId: topicMap['dynamic-programming'],
    title: 'Longest Increasing Subsequence (LIS)',
    category: 'Dynamic Programming',
    analogy:
      'Building a staircase from scattered step heights in order: you want the longest sequence of steps that strictly goes upward without reordering.',
    explanation:
      'Maintain a tails array where tails[k] holds the smallest possible ending element of an increasing subsequence of length k + 1. For each number x, binary search its insertion spot in tails (patience sorting) to achieve O(n log n) time.',
    dryRun: [
      'Input: [10, 9, 2, 5, 3, 7, 101, 18]',
      '10 -> tails=[10]; 9 replaces 10 -> [9]; 2 replaces 9 -> [2]',
      '5 appends -> [2, 5]; 3 replaces 5 -> [2, 3]',
      '7 appends -> [2, 3, 7]; 101 appends -> [2, 3, 7, 101]',
      '18 replaces 101 -> [2, 3, 7, 18] -> LIS Length = 4',
    ],
    codeSnippets: {
      cpp: `int lengthOfLIS(const vector<int>& nums) {
    vector<int> tails;
    for (int x : nums) {
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return tails.size();
}`,
      java: `public static int lengthOfLIS(int[] nums) {
    int[] tails = new int[nums.length];
    int size = 0;
    for (int x : nums) {
        int l = 0, r = size;
        while (l < r) {
            int mid = (l + r) / 2;
            if (tails[mid] < x) l = mid + 1;
            else r = mid;
        }
        tails[l] = x;
        if (l == size) size++;
    }
    return size;
}`,
      js: `function lengthOfLIS(nums) {
  const tails = [];
  for (const x of nums) {
    let l = 0, r = tails.length;
    while (l < r) {
      const mid = (l + r) >> 1;
      if (tails[mid] < x) l = mid + 1;
      else r = mid;
    }
    tails[l] = x;
  }
  return tails.length;
}`,
    },
    complexity: {
      timeBest: 'O(n log n)',
      timeAvg: 'O(n log n)',
      timeWorst: 'O(n log n)',
      space: 'O(n)',
    },
  },
  {
    topicId: topicMap['dynamic-programming'],
    title: 'Coin Change (Minimum Coins)',
    category: 'Dynamic Programming',
    analogy:
      'A cashier making exact change with the fewest coins possible: greedy fails on weird denominations like [1, 3, 4] for 6, so DP checks every optimal sub-amount.',
    explanation:
      'Define dp[a] as the minimum coins needed to form amount a (initialized to Infinity, with dp[0] = 0). For every amount a from 1 to target, try every coin <= a and update dp[a] = min(dp[a], 1 + dp[a - coin]).',
    dryRun: [
      'Coins = [1, 3, 4], Amount = 6',
      'dp = [0, INF, INF, INF, INF, INF, INF]',
      'dp[1]=1, dp[2]=2, dp[3]=min(3, 1+dp[0])=1, dp[4]=1',
      'dp[5]=min(1+dp[4], 1+dp[2], 1+dp[1]) = 2',
      'dp[6]=min(1+dp[5], 1+dp[3], 1+dp[2]) = 2 (3 + 3)',
    ],
    codeSnippets: {
      cpp: `int coinChange(const vector<int>& coins, int amount) {
    vector<int> dp(amount + 1, amount + 1);
    dp[0] = 0;
    for (int a = 1; a <= amount; ++a) {
        for (int c : coins) {
            if (c <= a) dp[a] = min(dp[a], 1 + dp[a - c]);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`,
      java: `public static int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, amount + 1);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) {
            if (c <= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`,
      js: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]);
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    },
    complexity: {
      timeBest: 'O(amount * k)',
      timeAvg: 'O(amount * k)',
      timeWorst: 'O(amount * k)',
      space: 'O(amount)',
    },
  },
  {
    topicId: topicMap['dynamic-programming'],
    title: 'Edit Distance (Levenshtein)',
    category: 'Dynamic Programming',
    analogy:
      'Autocorrect measuring how many typos separate "horse" from "ros": each character can be inserted, deleted, or replaced.',
    explanation:
      'Build a 2D DP table where dp[i][j] is the minimum edits to convert word1[0..i-1] into word2[0..j-1]. If characters match, copy dp[i-1][j-1]; otherwise take 1 + min(insert dp[i][j-1], delete dp[i-1][j], replace dp[i-1][j-1]).',
    dryRun: [
      'word1 = "horse", word2 = "ros"',
      'Base cases: dp[i][0] = i (deletes), dp[0][j] = j (inserts)',
      'Convert "hor" -> "r": replace h->r, delete o -> 2 edits',
      'Match "r" -> "r", delete "s" vs match "s", delete "e" -> Total Edit Distance = 3',
    ],
    codeSnippets: {
      cpp: `int minDistance(string w1, string w2) {
    int m = w1.size(), n = w2.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 0; i <= m; ++i) dp[i][0] = i;
    for (int j = 0; j <= n; ++j) dp[0][j] = j;
    for (int i = 1; i <= m; ++i) {
        for (int j = 1; j <= n; ++j) {
            if (w1[i - 1] == w2[j - 1]) dp[i][j] = dp[i - 1][j - 1];
            else dp[i][j] = 1 + min({dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]});
        }
    }
    return dp[m][n];
}`,
      java: `public int minDistance(String w1, String w2) {
    int m = w1.length(), n = w2.length();
    int[][] dp = new int[m + 1][n + 1];
    for (int i = 0; i <= m; i++) dp[i][0] = i;
    for (int j = 0; j <= n; j++) dp[0][j] = j;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (w1.charAt(i - 1) == w2.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1];
            else dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
        }
    }
    return dp[m][n];
}`,
      js: `function minDistance(w1, w2) {
  const m = w1.length, n = w2.length;
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (__, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (w1[i - 1] === w2[j - 1]) dp[i][j] = dp[i - 1][j - 1];
      else dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}`,
    },
    complexity: {
      timeBest: 'O(m * n)',
      timeAvg: 'O(m * n)',
      timeWorst: 'O(m * n)',
      space: 'O(m * n)',
    },
  },
  {
    topicId: topicMap['greedy'],
    title: 'Fractional Knapsack',
    category: 'Greedy',
    analogy:
      'Filling a sack with gold dust, silver dust, and spices: unlike solid bricks, you can scoop a fraction of any ingredient, so always prioritize the highest price-per-kilogram first.',
    explanation:
      'Sort all items in descending order of value-to-weight ratio (value / weight). Greedily take each full item while capacity allows; if the remaining capacity is smaller than the next item’s weight, take the exact fraction remainingCap / weight and stop.',
    dryRun: [
      'Items: (v=60, w=10 -> ratio 6), (v=100, w=20 -> ratio 5), (v=120, w=30 -> ratio 4), Capacity W = 50',
      'Take item 1 completely: cap = 40, value = 60',
      'Take item 2 completely: cap = 20, value = 160',
      'Take 20/30 (2/3) of item 3: value += 120 * (2/3) = 80 -> Total = 240',
    ],
    codeSnippets: {
      cpp: `double fractionalKnapsack(int W, vector<pair<int, int>>& items) {
    sort(items.begin(), items.end(), [](auto& a, auto& b) {
        return (double)a.first / a.second > (double)b.first / b.second;
    });
    double total = 0.0;
    for (auto [val, wt] : items) {
        if (W >= wt) { total += val; W -= wt; }
        else { total += val * ((double)W / wt); break; }
    }
    return total;
}`,
      java: `public static double fractionalKnapsack(int W, int[][] items) {
    Arrays.sort(items, (a, b) -> Double.compare((double) b[0] / b[1], (double) a[0] / a[1]));
    double total = 0.0;
    for (int[] item : items) {
        if (W >= item[1]) { total += item[0]; W -= item[1]; }
        else { total += item[0] * ((double) W / item[1]); break; }
    }
    return total;
}`,
      js: `function fractionalKnapsack(W, items) {
  const sorted = [...items].sort((a, b) => b.value / b.weight - a.value / a.weight);
  let total = 0;
  for (const { value, weight } of sorted) {
    if (W >= weight) {
      total += value;
      W -= weight;
    } else {
      total += value * (W / weight);
      break;
    }
  }
  return total;
}`,
    },
    complexity: {
      timeBest: 'O(n log n)',
      timeAvg: 'O(n log n)',
      timeWorst: 'O(n log n)',
      space: 'O(1)',
    },
  },
  {
    topicId: topicMap['graphs'],
    title: 'Depth-First Search (DFS)',
    category: 'Graph Algorithms',
    analogy:
      'Exploring a winding cave system: walk down one tunnel as deep as possible until you hit a dead end, then backtrack to the last fork and try the next unexplored path.',
    explanation:
      'DFS traverses a graph by plunging as deep as possible along each branch before backtracking. Implemented cleanly with recursion (or an explicit Stack) and a visited set, DFS powers cycle detection, connected components, and topological ordering.',
    dryRun: [
      'Adjacency: 0:[1,2], 1:[3], 2:[4], 3:[], 4:[], Start = 0',
      'Visit 0 -> go to first neighbor 1 -> go to neighbor 3 (dead end, backtrack)',
      'Back at 0 -> explore next neighbor 2 -> go to neighbor 4',
      'Final DFS Traversal Order: [0, 1, 3, 2, 4]',
    ],
    codeSnippets: {
      cpp: `void dfsHelper(int u, const vector<vector<int>>& adj, vector<bool>& vis, vector<int>& order) {
    vis[u] = true;
    order.push_back(u);
    for (int v : adj[u]) {
        if (!vis[v]) dfsHelper(v, adj, vis, order);
    }
}`,
      java: `public static void dfs(int u, List<List<Integer>> adj, boolean[] vis, List<Integer> order) {
    vis[u] = true;
    order.add(u);
    for (int v : adj.get(u)) {
        if (!vis[v]) dfs(v, adj, vis, order);
    }
}`,
      js: `function dfs(start, adj) {
  const visited = new Set();
  const order = [];
  function visit(u) {
    visited.add(u);
    order.push(u);
    for (const v of adj[u]) {
      if (!visited.has(v)) visit(v);
    }
  }
  visit(start);
  return order;
}`,
    },
    complexity: {
      timeBest: 'O(V + E)',
      timeAvg: 'O(V + E)',
      timeWorst: 'O(V + E)',
      space: 'O(V)',
    },
  },
  {
    topicId: topicMap['graphs'],
    title: "Topological Sort (Kahn's Algorithm)",
    category: 'Graph Algorithms',
    analogy:
      'Course prerequisites at university: you can only enroll in classes whose prerequisite count (in-degree) has dropped to zero.',
    explanation:
      "Kahn's Algorithm produces a linear ordering of vertices in a Directed Acyclic Graph (DAG). Compute the in-degree of every node, enqueue all nodes with in-degree 0, then repeatedly pop a node, append it to the result, and decrement neighbors' in-degrees.",
    dryRun: [
      'Directed edges: 5->2, 5->0, 4->0, 4->1, 2->3, 3->1',
      'Initial in-degrees: 0:2, 1:2, 2:1, 3:1, 4:0, 5:0 -> Queue = [4, 5]',
      'Pop 4 -> decrement 0(1), 1(1). Pop 5 -> decrement 2(0), 0(0) -> Queue = [2, 0]',
      'Pop 2 -> decrement 3(0) -> Queue = [0, 3]. Pop 0. Pop 3 -> decrement 1(0) -> Pop 1',
      'Topological Order: [4, 5, 2, 0, 3, 1]',
    ],
    codeSnippets: {
      cpp: `vector<int> topoSort(int V, const vector<vector<int>>& adj) {
    vector<int> indeg(V, 0), order;
    for (int u = 0; u < V; ++u)
        for (int v : adj[u]) indeg[v]++;
    queue<int> q;
    for (int i = 0; i < V; ++i) if (indeg[i] == 0) q.push(i);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    return order;
}`,
      java: `public static List<Integer> topoSort(int V, List<List<Integer>> adj) {
    int[] indeg = new int[V];
    for (int u = 0; u < V; u++)
        for (int v : adj.get(u)) indeg[v]++;
    Queue<Integer> q = new LinkedList<>();
    for (int i = 0; i < V; i++) if (indeg[i] == 0) q.offer(i);
    List<Integer> order = new ArrayList<>();
    while (!q.isEmpty()) {
        int u = q.poll();
        order.add(u);
        for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
    }
    return order;
}`,
      js: `function topoSort(V, adj) {
  const indeg = new Array(V).fill(0);
  for (let u = 0; u < V; u++) {
    for (const v of adj[u]) indeg[v]++;
  }
  const q = [];
  for (let i = 0; i < V; i++) if (indeg[i] === 0) q.push(i);
  const order = [];
  while (q.length) {
    const u = q.shift();
    order.push(u);
    for (const v of adj[u]) {
      if (--indeg[v] === 0) q.push(v);
    }
  }
  return order;
}`,
    },
    complexity: {
      timeBest: 'O(V + E)',
      timeAvg: 'O(V + E)',
      timeWorst: 'O(V + E)',
      space: 'O(V)',
    },
  },
  {
    topicId: topicMap['graphs'],
    title: "Kruskal's Minimum Spanning Tree",
    category: 'Graph Algorithms',
    analogy:
      'Connecting island towns with the cheapest fiber-optic cables: list all possible bridges from cheapest to costliest and build a bridge only if the two towns aren’t already connected.',
    explanation:
      "Kruskal's Algorithm sorts all graph edges by weight ascending and uses a Disjoint Set Union (Union-Find with path compression) to add the next lightest edge that does not form a cycle, stopping once V - 1 edges form the Minimum Spanning Tree.",
    dryRun: [
      'Vertices = 4, Sorted edges: (0-1, w=1), (1-2, w=2), (0-2, w=3), (2-3, w=4)',
      'Pick (0-1, w=1): union(0, 1) -> MST weight = 1',
      'Pick (1-2, w=2): union(1, 2) -> MST weight = 3',
      'Skip (0-2, w=3): find(0) == find(2) (would form a cycle!)',
      'Pick (2-3, w=4): union(2, 3) -> Total MST weight = 7 with 3 edges',
    ],
    codeSnippets: {
      cpp: `int findParent(int x, vector<int>& parent) {
    return parent[x] == x ? x : parent[x] = findParent(parent[x], parent);
}

int kruskalMST(int V, vector<tuple<int, int, int>>& edges) {
    sort(edges.begin(), edges.end()); // (weight, u, v)
    vector<int> parent(V);
    iota(parent.begin(), parent.end(), 0);
    int mstWeight = 0;
    for (auto [w, u, v] : edges) {
        int pu = findParent(u, parent), pv = findParent(v, parent);
        if (pu != pv) {
            parent[pu] = pv;
            mstWeight += w;
        }
    }
    return mstWeight;
}`,
      java: `private static int find(int x, int[] parent) {
    return parent[x] == x ? x : (parent[x] = find(parent[x], parent));
}

public static int kruskalMST(int V, int[][] edges) {
    Arrays.sort(edges, Comparator.comparingInt(e -> e[2]));
    int[] parent = new int[V];
    for (int i = 0; i < V; i++) parent[i] = i;
    int total = 0;
    for (int[] e : edges) {
        int pu = find(e[0], parent), pv = find(e[1], parent);
        if (pu != pv) { parent[pu] = pv; total += e[2]; }
    }
    return total;
}`,
      js: `function kruskalMST(V, edges) {
  const parent = Array.from({ length: V }, (_, i) => i);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const sorted = [...edges].sort((a, b) => a[2] - b[2]);
  let total = 0;
  for (const [u, v, w] of sorted) {
    const pu = find(u), pv = find(v);
    if (pu !== pv) {
      parent[pu] = pv;
      total += w;
    }
  }
  return total;
}`,
    },
    complexity: {
      timeBest: 'O(E log E)',
      timeAvg: 'O(E log E)',
      timeWorst: 'O(E log E)',
      space: 'O(V)',
    },
  },
];

const buildProblemsData = (topicMap) => [
  // Arrays
  {
    topicId: topicMap['arrays'],
    title: 'Two Sum',
    difficulty: 'Basic',
    patternTag: 'Hash Map Lookup',
    leetcodeUrl: 'https://leetcode.com/problems/two-sum/',
  },
  {
    topicId: topicMap['arrays'],
    title: 'Move Zeroes',
    difficulty: 'Basic',
    patternTag: 'Two Pointers',
    leetcodeUrl: 'https://leetcode.com/problems/move-zeroes/',
  },
  {
    topicId: topicMap['arrays'],
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    patternTag: 'Greedy / Prefix Min',
    leetcodeUrl: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
  },
  {
    topicId: topicMap['arrays'],
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    patternTag: "Kadane's Algorithm",
    leetcodeUrl: 'https://leetcode.com/problems/maximum-subarray/',
  },
  {
    topicId: topicMap['arrays'],
    title: '3Sum',
    difficulty: 'Medium',
    patternTag: 'Sorting + Two Pointers',
    leetcodeUrl: 'https://leetcode.com/problems/3sum/',
  },
  {
    topicId: topicMap['arrays'],
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    patternTag: 'Two Pointers / Prefix Max',
    leetcodeUrl: 'https://leetcode.com/problems/trapping-rain-water/',
  },

  // Strings
  {
    topicId: topicMap['strings'],
    title: 'Valid Palindrome',
    difficulty: 'Basic',
    patternTag: 'Two Pointers',
    leetcodeUrl: 'https://leetcode.com/problems/valid-palindrome/',
  },
  {
    topicId: topicMap['strings'],
    title: 'Valid Anagram',
    difficulty: 'Easy',
    patternTag: 'Frequency Counter',
    leetcodeUrl: 'https://leetcode.com/problems/valid-anagram/',
  },
  {
    topicId: topicMap['strings'],
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    patternTag: 'Sliding Window',
    leetcodeUrl: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
  },
  {
    topicId: topicMap['strings'],
    title: 'Group Anagrams',
    difficulty: 'Medium',
    patternTag: 'Hash Map Grouping',
    leetcodeUrl: 'https://leetcode.com/problems/group-anagrams/',
  },
  {
    topicId: topicMap['strings'],
    title: 'Minimum Window Substring',
    difficulty: 'Hard',
    patternTag: 'Sliding Window',
    leetcodeUrl: 'https://leetcode.com/problems/minimum-window-substring/',
  },

  // Linked Lists
  {
    topicId: topicMap['linked-lists'],
    title: 'Middle of the Linked List',
    difficulty: 'Basic',
    patternTag: 'Fast & Slow Pointers',
    leetcodeUrl: 'https://leetcode.com/problems/middle-of-the-linked-list/',
  },
  {
    topicId: topicMap['linked-lists'],
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    patternTag: 'In-Place Pointer Reversal',
    leetcodeUrl: 'https://leetcode.com/problems/reverse-linked-list/',
  },
  {
    topicId: topicMap['linked-lists'],
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    patternTag: 'Dummy Head + Two Pointers',
    leetcodeUrl: 'https://leetcode.com/problems/merge-two-sorted-lists/',
  },
  {
    topicId: topicMap['linked-lists'],
    title: 'Remove Nth Node From End of List',
    difficulty: 'Medium',
    patternTag: 'Two Pointers Gap',
    leetcodeUrl: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/',
  },
  {
    topicId: topicMap['linked-lists'],
    title: 'Merge k Sorted Lists',
    difficulty: 'Hard',
    patternTag: 'Divide & Conquer / Min Heap',
    leetcodeUrl: 'https://leetcode.com/problems/merge-k-sorted-lists/',
  },

  // Stacks & Queues
  {
    topicId: topicMap['stacks-queues'],
    title: 'Implement Stack using Queues',
    difficulty: 'Basic',
    patternTag: 'Queue Simulation',
    leetcodeUrl: 'https://leetcode.com/problems/implement-stack-using-queues/',
  },
  {
    topicId: topicMap['stacks-queues'],
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    patternTag: 'Stack Bracket Matching',
    leetcodeUrl: 'https://leetcode.com/problems/valid-parentheses/',
  },
  {
    topicId: topicMap['stacks-queues'],
    title: 'Min Stack',
    difficulty: 'Medium',
    patternTag: 'Auxiliary State Stack',
    leetcodeUrl: 'https://leetcode.com/problems/min-stack/',
  },
  {
    topicId: topicMap['stacks-queues'],
    title: 'Daily Temperatures',
    difficulty: 'Medium',
    patternTag: 'Monotonic Decreasing Stack',
    leetcodeUrl: 'https://leetcode.com/problems/daily-temperatures/',
  },
  {
    topicId: topicMap['stacks-queues'],
    title: 'Largest Rectangle in Histogram',
    difficulty: 'Hard',
    patternTag: 'Monotonic Stack',
    leetcodeUrl: 'https://leetcode.com/problems/largest-rectangle-in-histogram/',
  },

  // Trees
  {
    topicId: topicMap['trees'],
    title: 'Binary Tree Inorder Traversal',
    difficulty: 'Basic',
    patternTag: 'DFS Traversal',
    leetcodeUrl: 'https://leetcode.com/problems/binary-tree-inorder-traversal/',
  },
  {
    topicId: topicMap['trees'],
    title: 'Invert Binary Tree',
    difficulty: 'Easy',
    patternTag: 'Tree Recursion',
    leetcodeUrl: 'https://leetcode.com/problems/invert-binary-tree/',
  },
  {
    topicId: topicMap['trees'],
    title: 'Maximum Depth of Binary Tree',
    difficulty: 'Easy',
    patternTag: 'DFS / BFS Depth',
    leetcodeUrl: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
  },
  {
    topicId: topicMap['trees'],
    title: 'Binary Tree Level Order Traversal',
    difficulty: 'Medium',
    patternTag: 'BFS Queue',
    leetcodeUrl: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
  },
  {
    topicId: topicMap['trees'],
    title: 'Validate Binary Search Tree',
    difficulty: 'Medium',
    patternTag: 'BST Range Invariant',
    leetcodeUrl: 'https://leetcode.com/problems/validate-binary-search-tree/',
  },
  {
    topicId: topicMap['trees'],
    title: 'Serialize and Deserialize Binary Tree',
    difficulty: 'Hard',
    patternTag: 'Preorder / BFS Encoding',
    leetcodeUrl: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/',
  },

  // Graphs
  {
    topicId: topicMap['graphs'],
    title: 'Find if Path Exists in Graph',
    difficulty: 'Basic',
    patternTag: 'BFS / DFS Connectivity',
    leetcodeUrl: 'https://leetcode.com/problems/find-if-path-exists-in-graph/',
  },
  {
    topicId: topicMap['graphs'],
    title: 'Number of Islands',
    difficulty: 'Medium',
    patternTag: 'Grid DFS / BFS',
    leetcodeUrl: 'https://leetcode.com/problems/number-of-islands/',
  },
  {
    topicId: topicMap['graphs'],
    title: 'Clone Graph',
    difficulty: 'Medium',
    patternTag: 'BFS + Visited Map',
    leetcodeUrl: 'https://leetcode.com/problems/clone-graph/',
  },
  {
    topicId: topicMap['graphs'],
    title: 'Course Schedule',
    difficulty: 'Medium',
    patternTag: 'Topological Sort (Kahn)',
    leetcodeUrl: 'https://leetcode.com/problems/course-schedule/',
  },
  {
    topicId: topicMap['graphs'],
    title: 'Word Ladder',
    difficulty: 'Hard',
    patternTag: 'Shortest Path BFS',
    leetcodeUrl: 'https://leetcode.com/problems/word-ladder/',
  },

  // Dynamic Programming
  {
    topicId: topicMap['dynamic-programming'],
    title: 'Fibonacci Number',
    difficulty: 'Basic',
    patternTag: 'Memoization / 1D DP',
    leetcodeUrl: 'https://leetcode.com/problems/fibonacci-number/',
  },
  {
    topicId: topicMap['dynamic-programming'],
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    patternTag: '1D Fibonacci DP',
    leetcodeUrl: 'https://leetcode.com/problems/climbing-stairs/',
  },
  {
    topicId: topicMap['dynamic-programming'],
    title: 'House Robber',
    difficulty: 'Medium',
    patternTag: 'Take or Skip DP',
    leetcodeUrl: 'https://leetcode.com/problems/house-robber/',
  },
  {
    topicId: topicMap['dynamic-programming'],
    title: 'Coin Change',
    difficulty: 'Medium',
    patternTag: 'Unbounded Knapsack DP',
    leetcodeUrl: 'https://leetcode.com/problems/coin-change/',
  },
  {
    topicId: topicMap['dynamic-programming'],
    title: 'Edit Distance',
    difficulty: 'Hard',
    patternTag: '2D Grid DP',
    leetcodeUrl: 'https://leetcode.com/problems/edit-distance/',
  },
];

const buildVideosData = (topicMap) => [
  {
    topicId: topicMap['arrays'],
    title: "Kadane's Algorithm | Maximum Subarray Sum | Finding and Printing",
    youtubeEmbedId: 'AHZpyENo7k4',
    channelName: 'take U forward (Striver)',
    duration: '20:42',
  },
  {
    topicId: topicMap['arrays'],
    title: 'Rotate Array by K places | Union, Intersection & Move Zeros to End',
    youtubeEmbedId: 'wvcQg43_V8U',
    channelName: 'take U forward (Striver)',
    duration: '47:15',
  },
  {
    topicId: topicMap['arrays'],
    title: 'Two Sum & Arrays Hashing Intuition',
    youtubeEmbedId: 'KLlXCFG5TnA',
    channelName: 'NeetCode',
    duration: '12:24',
  },
  {
    topicId: topicMap['strings'],
    title: 'Longest Substring Without Repeating Characters — Sliding Window',
    youtubeEmbedId: 'wiGpQwVHdE0',
    channelName: 'NeetCode',
    duration: '14:53',
  },
  {
    topicId: topicMap['linked-lists'],
    title: 'Linked List Interview Questions — Google, Amazon & Microsoft',
    youtubeEmbedId: '70tx7KcMROc',
    channelName: 'Kunal Kushwaha',
    duration: '2:56:10',
  },
  {
    topicId: topicMap['linked-lists'],
    title: 'Reverse Linked List — Iterative & Recursive Pointer Logic',
    youtubeEmbedId: 'G0_I-ZF0S38',
    channelName: 'NeetCode',
    duration: '13:15',
  },
  {
    topicId: topicMap['stacks-queues'],
    title: 'L1. Introduction to Stack and Queue | Complete Implementation',
    youtubeEmbedId: 'tqQ5fTamIN4',
    channelName: 'take U forward (Striver)',
    duration: '45:10',
  },
  {
    topicId: topicMap['stacks-queues'],
    title: 'L2. Check for Balanced Parentheses | Stack and Queue',
    youtubeEmbedId: 'xwjS0iZhw4I',
    channelName: 'take U forward (Striver)',
    duration: '11:32',
  },
  {
    topicId: topicMap['trees'],
    title: 'L1. Introduction to Trees | Types of Binary Trees',
    youtubeEmbedId: '_ANrF3FJm7I',
    channelName: 'take U forward (Striver)',
    duration: '14:25',
  },
  {
    topicId: topicMap['trees'],
    title: '10.1 AVL Tree — Insertion and LL, RR, LR, RL Rotations',
    youtubeEmbedId: 'jDM6_TnYIqE',
    channelName: 'Abdul Bari',
    duration: '28:14',
  },
  {
    topicId: topicMap['trees'],
    title: 'Lecture 62: Binary Trees & Representation | All Traversals',
    youtubeEmbedId: '5NiXlPrLslg',
    channelName: 'CodeHelp - by Love Babbar',
    duration: '1:02:40',
  },
  {
    topicId: topicMap['trees'],
    title: 'Binary Tree Algorithms for Technical Interviews',
    youtubeEmbedId: 'fAAZixBzIAI',
    channelName: 'freeCodeCamp.org',
    duration: '2:00:11',
  },
  {
    topicId: topicMap['graphs'],
    title: 'G-5. Breadth-First Search (BFS) | C++ and Java Graph Traversal',
    youtubeEmbedId: '-tgVpUgsQ5k',
    channelName: 'take U forward (Striver)',
    duration: '18:55',
  },
  {
    topicId: topicMap['graphs'],
    title: 'Graph Algorithms for Technical Interviews — Full Course',
    youtubeEmbedId: 'tWVWeAqZ0WU',
    channelName: 'freeCodeCamp.org',
    duration: '2:13:20',
  },
  {
    topicId: topicMap['dynamic-programming'],
    title: 'DP 1. Introduction to Dynamic Programming | Memoization & Tabulation',
    youtubeEmbedId: 'tyB0ztf0DNY',
    channelName: 'take U forward (Striver)',
    duration: '36:18',
  },
  {
    topicId: topicMap['dynamic-programming'],
    title: 'Dynamic Programming — Learn to Solve Algorithmic Problems',
    youtubeEmbedId: 'oBt53YbR9Kk',
    channelName: 'freeCodeCamp.org',
    duration: '5:10:01',
  },
  {
    topicId: topicMap['searching-sorting'],
    title: 'Binary Search Interview Questions — Google, Facebook & Amazon',
    youtubeEmbedId: 'W9QJ8HaRvJQ',
    channelName: 'Kunal Kushwaha',
    duration: '4:09:20',
  },
];

export const seedDatabase = async ({
  connect = true,
  closeConnection = true,
  onlyIfEmpty = false,
} = {}) => {
  try {
    if (connect) {
      await connectDB();
    }

    if (onlyIfEmpty) {
      const existingTopics = await Topic.countDocuments();
      if (existingTopics > 0) {
        return;
      }
    }

    console.log('Clearing existing ByteSight collections...');

    await Promise.all([
      Topic.deleteMany({}),
      Algorithm.deleteMany({}),
      LeetCodeProblem.deleteMany({}),
      VideoLecture.deleteMany({}),
    ]);

    console.log('Inserting Topics...');
    const createdTopics = await Topic.insertMany(topicsData);
    const topicMap = {};
    for (const topic of createdTopics) {
      topicMap[topic.slug] = topic._id;
    }

    console.log('Inserting Algorithms...');
    const realLifeExamples = {
      'Merge Sort':
        'Used by Python (Timsort) and Java (Arrays.sort for objects) to stably sort huge databases, e-commerce product catalogs by price/rating, and external disk files that exceed RAM.',
      'Quick Sort':
        'Powering C++ std::sort and database query engines to sort millions of analytics rows, leaderboards, and financial transactions in-place with high cache locality.',
      'Heap Sort':
        'Used in embedded systems and OS kernel schedulers where strict O(n log n) worst-case sorting with zero extra O(n) memory allocation is mandatory.',
      'Insertion Sort':
        'Used inside hybrid sorting algorithms (Timsort/Introsort) to sort small subarrays (<32 items) and real-time sensor streams where new readings arrive nearly sorted.',
      'Counting Sort':
        'Sorting millions of students by percentile/exam score (0–100), pixel color histograms (0–255) in image editing, and age demographics in census datasets.',
      'Binary Search':
        'Database B-Tree index lookups, finding the exact commit that introduced a bug with `git bisect`, and looking up words in an autocomplete dictionary.',
      'Binary Search on Answer':
        'Cloud capacity planning: finding the minimum number of servers needed to process daily traffic SLAs, or minimizing maximum truck load across delivery days.',
      'Search in Rotated Sorted Array':
        'Querying circular ring-buffer log files sorted by timestamp that wrapped around midnight.',
      'Subsets (Power Set Backtracking)':
        'Generating all possible pizza topping combinations, feature-flag configurations in testing, or portfolio asset combinations.',
      'Permutations Generation':
        'Testing all delivery stop sequences for a local courier, generating anagram candidates, or scheduling exam seating arrangements.',
      'Tower of Hanoi':
        'Rotating tape/disk backup schemes (Grandfather-Father-Son rotation) and modeling recursive call-stack execution in compiler theory.',
      'N-Queens (Backtracking)':
        'Constraint satisfaction solvers in chip layout verification, conflict-free exam timetabling, and parallel wireless channel assignment.',
      '0/1 Knapsack':
        'Selecting high-ROI engineering features for a sprint under a fixed team capacity, or loading cargo containers up to a ship weight limit.',
      'Longest Common Subsequence (LCS)':
        'Powering `git diff` to highlight changed lines between file commits and comparing DNA/RNA strands in bioinformatics.',
      'Longest Increasing Subsequence (LIS)':
        'Detecting the longest upward stock growth trend across historical prices or optimizing box-stacking heights in warehouse logistics.',
      'Coin Change (Minimum Coins)':
        'ATM cash dispensers and vending machines computing the fewest bills/coins to dispense exact change.',
      'Edit Distance (Levenshtein)':
        'Spellcheckers, autocorrect keyboards, search-engine "Did you mean...?" suggestions, and fuzzy string matching.',
      'Activity Selection (Interval Scheduling)':
        'Booking the maximum number of back-to-back conference room meetings or scheduling non-overlapping CPU batch jobs.',
      "Kadane's Algorithm (Maximum Subarray)":
        'Analyzing stock market charts to find the single most profitable contiguous window or brightest segment in signal/image processing.',
      'Fractional Knapsack':
        'Blending bulk commodities (coffee beans, spices, fuels) or allocating bandwidth slices to maximize revenue per megabit.',
      'Breadth-First Search (BFS)':
        'Finding degrees of separation on LinkedIn/social networks, shortest hop routing in peer-to-peer networks, and web crawlers.',
      'Depth-First Search (DFS)':
        'Solving mazes, detecting circular dependencies in package managers (npm/pip), and garbage collection reachability checks.',
      "Dijkstra's Shortest Path":
        'Google Maps / Uber GPS navigation finding the fastest driving route across weighted city roads and OSPF internet packet routing.',
      "Topological Sort (Kahn's Algorithm)":
        'Build systems (Webpack, Vite, Make) compiling modules in dependency order and university course prerequisite planners.',
      "Kruskal's Minimum Spanning Tree":
        'Laying out electrical grids, fiber-optic internet cables, or water pipelines across neighborhoods at minimum total construction cost.',
    };

    const enrichedAlgorithms = buildAlgorithmsData(topicMap).map((algo) => ({
      ...algo,
      realLifeExample: realLifeExamples[algo.title] || algo.analogy,
    }));
    const algorithms = await Algorithm.insertMany(enrichedAlgorithms);

    console.log('Inserting LeetCode Problems...');
    const problems = await LeetCodeProblem.insertMany(buildProblemsData(topicMap));

    console.log('Inserting Curated YouTube Video Lectures...');
    const videos = await VideoLecture.insertMany(buildVideosData(topicMap));

    // Create a demo learner account if none exists
    const demoEmail = 'demo@bytesight.dev';
    const existingDemo = await User.findOne({ email: demoEmail });
    if (!existingDemo) {
      const passwordHash = await bcrypt.hash('bytesight123', 10);
      const dayOffsets = [18, 17, 15, 13, 12, 10, 6, 5, 4, 3, 2, 1];
      const activityLog = dayOffsets.map((daysAgo, i) => {
        const d = new Date();
        d.setDate(d.getDate() - daysAgo);
        return { date: formatDateKey(d), count: (i % 3) + 1 };
      });
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      await User.create({
        name: 'Alex Rivera',
        email: demoEmail,
        passwordHash,
        problemProgress: [
          {
            problemId: problems[0]._id,
            status: 'Solved',
            notes: 'Store num -> index in a hash map; check complement (target - num) in O(1).',
          },
          {
            problemId: problems[6]._id,
            status: 'Solved',
            notes: 'Skip non-alphanumeric chars and compare left/right pointers case-insensitively.',
          },
          {
            problemId: problems[12]._id,
            status: 'Revisit',
            notes: 'Practice both iterative (prev/curr/next) and recursive pointer reversal.',
          },
        ],
        watchedVideos: [videos[0]._id, videos[3]._id],
        streak: {
          current: 6,
          longest: 9,
          lastActiveDate: formatDateKey(yesterday),
        },
        activityLog,
      });
      console.log('Demo user created -> email: demo@bytesight.dev / password: bytesight123');
    }

    console.log(
      `Seeded successfully: ${createdTopics.length} topics, ${algorithms.length} algorithms, ${problems.length} problems, ${videos.length} videos.`
    );
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  } finally {
    if (closeConnection) {
      await mongoose.connection.close();
    }
  }
};

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  seedDatabase({ connect: true, closeConnection: true, onlyIfEmpty: false });
}
