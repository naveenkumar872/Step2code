// C code shared by the Module 12 (trees) lessons: the node, newNode and BST insert.

export const NODE = ['struct node {', '    int data;', '    struct node *left;', '    struct node *right;', '};'];

export const NEW_NODE = [
  'struct node *newNode(int x) {',
  '    struct node *n = malloc(sizeof(struct node));',
  '    n->data = x;',
  '    n->left = NULL;',
  '    n->right = NULL;',
  '    return n;',
  '}',
];

export const INSERT = [
  'struct node *insert(struct node *root, int x) {',
  '    if (root == NULL) return newNode(x);',
  '    if (x < root->data) root->left = insert(root->left, x);',
  '    else root->right = insert(root->right, x);',
  '    return root;',
  '}',
];

export const INORDER = ['void inorder(struct node *r) {', '    if (r == NULL) return;', '    inorder(r->left);', '    printf("%d ", r->data);', '    inorder(r->right);', '}'];

/** #includes + node + newNode (+ insert, + inorder). */
export const prelude = (o: { insert?: boolean; inorder?: boolean } = {}) => [
  '#include <stdio.h>',
  '#include <stdlib.h>',
  '',
  ...NODE,
  '',
  ...NEW_NODE,
  '',
  ...(o.insert ? [...INSERT, ''] : []),
  ...(o.inorder ? [...INORDER, ''] : []),
];

/** main() that builds a BST by inserting values, then runs `body` lines. */
export const bstMain = (values: number[], body: string[]) => ['int main() {', '    struct node *root = NULL;', ...values.map((v) => `    root = insert(root, ${v});`), ...body.map((l) => `    ${l}`), '    return 0;', '}'];
