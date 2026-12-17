export const tasks = {
  window:{
    title:'Sliding window · Maximum sum',
    fn:'maxWindowSum',
    help:'Find the largest sum of exactly k consecutive values. Return null for an invalid window size. Aim for O(n) time and O(1) extra space.',
    code:`function maxWindowSum(nums: number[], k: number): number | null {
  if (!Number.isInteger(k) || k < 1 || k > nums.length) return null;

  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];
  let best = sum;

  for (let right = k; right < nums.length; right++) {
    sum += nums[right] - nums[right - k];
    best = Math.max(best, sum);
  }
  return best;
}

console.log(maxWindowSum([2, 1, 5, 1, 3, 2], 3));`,
    tests:[
      ['Middle window',[[2,1,5,1,3,2],3],9],['Negative values',[[-5,-2,-8,-1],2],-7],
      ['Last window',[[1,2,3,9],2],12],['One item',[[4,-3,7],1],7],
      ['Whole array',[[3,-2,4],3],5],['Repeated values',[[2,2,2,2],2],4],
      ['Empty array',[[],1],null],['Zero width',[[1,2],0],null],['Too wide',[[1,2],3],null],
      ['Fractional width',[[2,3],1.5],null]
    ]
  },
  unique:{
    title:'Sliding window · Unique substring',
    fn:'longestUnique',
    help:'Return the length of the longest substring without repeated characters. Count Unicode code points. Keep the start of the window moving forward.',
    code:`function longestUnique(text: string): number {
  const last = new Map<string, number>();
  let left = 0, right = 0, best = 0;
  for (const char of text) {
    left = Math.max(left, (last.get(char) ?? -1) + 1);
    last.set(char, right);
    best = Math.max(best, right - left + 1);
    right++;
  }
  return best;
}

console.log(longestUnique("abcabcbb"));`,
    tests:[['Repeats',['abcabcbb'],3],['One character',['aaaaa'],1],['Empty',[''],0],['Overlapping',['abba'],2],['Unicode',['😀a😀b'],3],['No repeats',['abc def'],7]]
  },
  pair:{
    title:'Hash map · Two sum',fn:'twoSum',
    help:'Return the first pair of indices that reaches the target while scanning left to right. Return an empty array if there is no match.',
    code:`function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const match = seen.get(target - nums[i]);
    if (match !== undefined) return [match, i];
    if (!seen.has(nums[i])) seen.set(nums[i], i);
  }
  return [];
}

console.log(twoSum([2, 7, 11, 15], 9));`,
    tests:[['First pair',[[2,7,11,15],9],[0,1]],['Duplicates',[[3,3],6],[0,1]],['No reuse',[[5],10],[]],['Negative',[[-2,7,0],5],[0,1]],['No match',[[1,2],9],[]]]
  },
  custom:{title:'Custom function',fn:'solve',help:'Write a function named solve. Change its parameters and the test rows to match your question. Use console.log to display output.',code:`function solve(value: number): number {
  return value;
}

console.log(solve(42));`,tests:[['Example',[42],42]]}
}
export function template(task,typed){
  return typed?task.code:task.code.replace(/: (?:number(?:\[\])?(?: \| null)?|string)/g,'').replace(/Map<[^>]*>/g,'Map')
}
export const query = `SELECT customer, SUM(amount) AS total
FROM orders
WHERE status = 'Paid'
GROUP BY customer
ORDER BY total DESC;`
export const cs = `using System;

public static class Program
{
    public static void Main()
    {
        Console.WriteLine(MaxWindowSum(new[] { 2, 1, 5, 1, 3, 2 }, 3));
    }

    public static long? MaxWindowSum(int[] nums, int k)
    {
        if (k < 1 || k > nums.Length) return null;
        long sum = 0;
        for (int i = 0; i < k; i++) sum += nums[i];
        long best = sum;
        for (int i = k; i < nums.Length; i++)
        {
            sum += (long)nums[i] - nums[i - k];
            best = Math.Max(best, sum);
        }
        return best;
    }
}`
export const duplicate = `using System;
using System.Collections.Generic;

public static class Program
{
    public static void Main()
    {
        var seen = new HashSet<int>();
        foreach (int id in new[] { 12, 7, 42, 7, 12 })
        {
            if (seen.Add(id)) continue;
            Console.WriteLine("First duplicate: " + id);
            return;
        }
        Console.WriteLine("All IDs are unique");
    }
}`
