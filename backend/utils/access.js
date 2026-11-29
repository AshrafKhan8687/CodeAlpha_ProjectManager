// Checks if a user is the owner or a member of a project.
// Call this with a project that has NOT been populated.
function isProjectMember(project, userId) {
    const id = userId.toString();
    if (project.owner.toString() === id) return true;
    return project.members.some(member => member.toString() === id);
}

// Only the project owner can do owner actions.
function isProjectOwner(project, userId) {
    return project.owner.toString() === userId.toString();
}

module.exports = { isProjectMember, isProjectOwner };
