const PROPERTY_TAGS = new Set(['value', 'requires', 'conflicts', 'related', 'a11y']);

function getCommentText(comment) {
  if (typeof comment === 'string') {
    return comment.trim();
  }

  if (Array.isArray(comment)) {
    return comment
      .map(part => {
        if (typeof part === 'string') {
          return part;
        }

        return part?.text || part?.name?.getText?.() || '';
      })
      .join('')
      .trim();
  }

  return '';
}

function splitDescription(value) {
  const separatorIndex = value.search(/\s+-\s+/);

  if (separatorIndex === -1) {
    return [value.trim(), ''];
  }

  const descriptionStart = value.indexOf('-', separatorIndex);

  return [value.slice(0, separatorIndex).trim(), value.slice(descriptionStart + 1).trim()];
}

function parseValue(comment) {
  const [value, description] = splitDescription(comment);

  if (!value) {
    throw new Error('@value requires a value before its description.');
  }

  if (!description) {
    throw new Error('@value requires a description.');
  }

  return { value, description };
}

function parseRelationship(comment, tagName) {
  const [condition, description] = splitDescription(comment);

  if (!condition) {
    throw new Error(`@${tagName} requires a property name.`);
  }

  const separatorIndex = condition.indexOf('=');

  if (separatorIndex === -1) {
    if (!description) {
      throw new Error(`@${tagName} requires a reason.`);
    }

    return { property: condition, description };
  }

  const property = condition.slice(0, separatorIndex).trim();
  const value = condition.slice(separatorIndex + 1).trim();

  if (!property || !value) {
    throw new Error(`@${tagName} must use <property>=<value> when specifying a value.`);
  }

  if (!description) {
    throw new Error(`@${tagName} requires a reason.`);
  }

  return { property, value, description };
}

function getJsDocTags(node, name) {
  return (node.jsDoc ?? []).flatMap(doc =>
    (doc.tags ?? []).filter(tag => tag.tagName?.getText() === name).map(tag => getCommentText(tag.comment)),
  );
}

function parseDependencies(node) {
  return getJsDocTags(node, 'dependency').map(comment => {
    const [name, description] = splitDescription(comment);

    if (!name) {
      throw new Error('@dependency requires a component name.');
    }

    return { name, description };
  });
}

function parsePropertyMetadata(node) {
  const metadata = {};

  for (const tagName of PROPERTY_TAGS) {
    const comments = getJsDocTags(node, tagName);

    if (!comments.length) {
      continue;
    }

    switch (tagName) {
      case 'value':
        metadata.values = comments.map(parseValue);
        break;
      case 'requires':
      case 'conflicts':
        metadata[tagName] = comments.map(comment => parseRelationship(comment, tagName));
        break;
      case 'related':
        if (comments.some(comment => !comment)) {
          throw new Error('@related requires a property name.');
        }
        metadata.related = comments;
        break;
      case 'a11y':
        if (comments.some(comment => !comment)) {
          throw new Error('@a11y requires an accessibility requirement.');
        }
        metadata.a11y = comments;
        break;
      default:
        break;
    }
  }

  return metadata;
}

function isInternalProperty(node, member, ts) {
  const isNonPublic = node.modifiers?.some(
    modifier => modifier.kind === ts.SyntaxKind.PrivateKeyword || modifier.kind === ts.SyntaxKind.ProtectedKeyword,
  );

  return (
    isNonPublic ||
    member.privacy === 'private' ||
    member.privacy === 'protected' ||
    getJsDocTags(node, 'internal').length > 0
  );
}

function getMixinName(node, ts) {
  let current = node.parent;

  while (current && !ts.isVariableDeclaration(current)) {
    current = current.parent;
  }

  return current?.name?.getText();
}

function getDeclaration(node, moduleDoc, ts) {
  if (ts.isClassDeclaration(node)) {
    const mixinName = getMixinName(node, ts);
    const mixinDeclaration = moduleDoc.declarations?.find(item => item.kind === 'mixin' && item.name === mixinName);

    if (mixinDeclaration) {
      return mixinDeclaration;
    }

    const className = node.name?.getText();
    const declaration = moduleDoc.declarations?.find(item => item.kind === 'class' && item.name === className);

    if (declaration) {
      return declaration;
    }

    return undefined;
  }

  if (ts.isClassExpression(node)) {
    const mixinName = getMixinName(node, ts);

    return moduleDoc.declarations?.find(declaration => declaration.kind === 'mixin' && declaration.name === mixinName);
  }

  return undefined;
}

function applyPropertyMetadata(node, declaration, ts) {
  for (const property of node.members ?? []) {
    if (!ts.isPropertyDeclaration(property) && !ts.isGetAccessorDeclaration(property)) {
      continue;
    }

    const propertyName = property.name?.getText().replace(/^['"]|['"]$/g, '');
    const member = declaration.members?.find(item => item.kind === 'field' && item.name === propertyName);

    if (!member || isInternalProperty(property, member, ts)) {
      continue;
    }

    const metadata = parsePropertyMetadata(property);

    if (!Object.keys(metadata).length) {
      continue;
    }

    member.momentum = { ...member.momentum, ...metadata };

    const attributeName = member.attribute ?? member.name;
    const attribute = declaration.attributes?.find(item => item.name === attributeName);

    if (attribute) {
      attribute.momentum = member.momentum;
    }
  }
}

function momentumPropertyTagsPlugin() {
  return {
    name: 'momentum-property-tags',
    analyzePhase({ ts, node, moduleDoc }) {
      if (!ts.isClassDeclaration(node) && !ts.isClassExpression(node)) {
        return;
      }

      const declaration = getDeclaration(node, moduleDoc, ts);

      if (!declaration) {
        return;
      }

      const dependencies = parseDependencies(node);

      if (dependencies.length) {
        declaration.dependencies = dependencies;
      }

      applyPropertyMetadata(node, declaration, ts);
    },
  };
}

module.exports = { momentumPropertyTagsPlugin };
